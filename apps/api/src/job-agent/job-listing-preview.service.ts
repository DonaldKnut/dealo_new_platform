import {
  BadGatewayException,
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { lookup } from 'node:dns/promises';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';

const MAX_PAGE_BYTES = 1_000_000;
const MAX_ROBOTS_BYTES = 256_000;
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const ROBOTS_TTL_MS = 60 * 60_000;
const ALLOWED_DOMAINS = [
  'jobberman.com',
  'fuzu.com',
  'hotnigerianjobs.com',
  'myjobmag.com',
  'indeed.com',
  'delon.ng',
  'delonjobs.com',
  'getajob.ng',
  'getajobng.com',
  'wrkmanapp.com',
];

type JsonRecord = Record<string, unknown>;

type HttpResult = {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
};

function plainText(raw: string) {
  const decoded = raw
    .replace(/&#(\d+);/g, (match, value: string) => {
      const codePoint = Number(value);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    })
    .replace(/&#x([0-9a-f]+);/gi, (match, value: string) => {
      const codePoint = Number.parseInt(value, 16);
      return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : match;
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
  return decoded
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type JobListingPreview = {
  source: string;
  url: string;
  title: string | null;
  company: string | null;
  location: string | null;
  remote: boolean;
  employmentType: string | null;
  salary: string | null;
  postedAt: string | null;
  description: string | null;
};

export function isPublicIpv4(address: string) {
  if (isIP(address) !== 4) return false;
  const [a, b, c] = address.split('.').map(Number);
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (
    a === 192 &&
    (b === 168 || (b === 0 && c === 0) || (b === 0 && c === 2) || (b === 88 && c === 99))
  )
    return false;
  if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  return true;
}

export function isAllowedHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return ALLOWED_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function validateUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new BadRequestException('Enter a valid job listing URL.');
  }
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    (url.port && url.port !== '443') ||
    !isAllowedHost(url.hostname) ||
    url.href.length > 2000
  ) {
    throw new BadRequestException('Use an HTTPS job listing URL from a supported job site.');
  }
  url.hash = '';
  return url;
}

async function publicIpv4For(hostname: string) {
  if (isIP(hostname)) throw new BadRequestException('IP-address URLs are not supported.');
  let addresses: { address: string; family: number }[];
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new BadGatewayException('The job site could not be reached.');
  }
  const address = addresses.find((item) => isPublicIpv4(item.address));
  if (!address)
    throw new BadRequestException('The job site did not resolve to a public IPv4 address.');
  return address.address;
}

function requestPinned(url: URL, address: string, maxBytes: number): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const req = httpsRequest(
      {
        hostname: address,
        port: 443,
        method: 'GET',
        path: `${url.pathname}${url.search}`,
        servername: url.hostname,
        headers: {
          Host: url.host,
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.8',
          'Accept-Encoding': 'identity',
          'User-Agent': 'DealoJobPreview/1.0 (+https://dealonetwork.com/jobs)',
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        let bytes = 0;
        res.on('data', (chunk: Buffer | string) => {
          const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          bytes += buffer.length;
          if (bytes > maxBytes) {
            req.destroy(new Error('The job page is too large.'));
            return;
          }
          chunks.push(buffer);
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      },
    );
    const timeout = setTimeout(
      () => req.destroy(new Error('The job site request timed out.')),
      REQUEST_TIMEOUT_MS,
    );
    req.on('close', () => clearTimeout(timeout));
    req.on('error', (error: Error) => reject(error));
    req.end();
  });
}

async function getPublicPage(
  startUrl: URL,
  maxBytes: number,
  onRedirect?: (url: URL) => Promise<void>,
): Promise<{ url: URL; response: HttpResult }> {
  let url = startUrl;
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    const address = await publicIpv4For(url.hostname);
    let response: HttpResult;
    try {
      response = await requestPinned(url, address, maxBytes);
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof BadGatewayException) throw error;
      throw new BadGatewayException(
        'The job site could not be reached or returned an oversized page.',
      );
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.location;
      if (typeof location !== 'string' || redirects === MAX_REDIRECTS) {
        throw new BadGatewayException('The job site returned too many redirects.');
      }
      url = validateUrl(new URL(location, url).toString());
      await onRedirect?.(url);
      continue;
    }
    return { url, response };
  }
  throw new BadGatewayException('The job site returned too many redirects.');
}

export function robotsAllowsPath(robots: string, path: string) {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let current: { agents: string[]; rules: { allow: boolean; path: string }[] } | null = null;
  let hasRules = false;

  for (const rawLine of robots.split(/\r?\n/)) {
    const line = rawLine.split('#', 1)[0].trim();
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const directive = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (directive === 'user-agent') {
      if (!current || hasRules) {
        current = { agents: [], rules: [] };
        groups.push(current);
        hasRules = false;
      }
      current.agents.push(value.toLowerCase());
    } else if ((directive === 'allow' || directive === 'disallow') && current && value) {
      current.rules.push({ allow: directive === 'allow', path: value });
      hasRules = true;
    }
  }

  const matchingRules = groups
    .filter((group) => group.agents.some((agent) => agent === '*' || agent === 'dealojobpreview'))
    .flatMap((group) => group.rules)
    .filter((rule) => {
      const endAnchored = rule.path.endsWith('$');
      const rulePath = endAnchored ? rule.path.slice(0, -1) : rule.path;
      const pattern = rulePath
        .split('*')
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*');
      return new RegExp(`^${pattern}${endAnchored ? '$' : ''}`).test(path);
    })
    .sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow));

  return matchingRules.length === 0 || matchingRules[0].allow;
}

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function flattenJsonLd(value: unknown): JsonRecord[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  const record = asRecord(value);
  if (!record) return [];
  const nested = record['@graph'];
  return [record, ...(nested ? flattenJsonLd(nested) : [])];
}

function isJobPosting(record: JsonRecord) {
  const rawType = record['@type'];
  const types = Array.isArray(rawType) ? rawType : [rawType];
  return types.some(
    (type) => typeof type === 'string' && type.toLowerCase().split(/[/:#]/).pop() === 'jobposting',
  );
}

function valueText(value: unknown): string | null {
  if (typeof value === 'string' || typeof value === 'number') {
    const text = String(value).trim();
    return text || null;
  }
  return null;
}

function htmlMeta(html: string, key: string) {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const meta of metas) {
    const keyMatch = meta.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i);
    if (keyMatch?.[1]?.toLowerCase() !== key.toLowerCase()) continue;
    const content = meta.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
    if (content?.[1]) return content[1];
  }
  return null;
}

function extractJobPosting(html: string): JsonRecord | null {
  const scripts = html.matchAll(
    /<script\b(?=[^>]*\btype\s*=\s*["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script\s*>/gi,
  );
  for (const match of scripts) {
    const raw = match[1]?.trim();
    if (!raw) continue;
    try {
      const parsed: unknown = JSON.parse(raw);
      const found = flattenJsonLd(parsed).find(isJobPosting);
      if (found) return found;
    } catch {
      continue;
    }
  }
  return null;
}

function locationText(jobLocation: unknown) {
  const locations = Array.isArray(jobLocation) ? jobLocation : [jobLocation];
  for (const location of locations) {
    const record = asRecord(location);
    const address = asRecord(record?.address);
    if (!address) continue;
    const parts = [address.addressLocality, address.addressRegion, address.addressCountry]
      .map((part) =>
        typeof part === 'object' && part !== null
          ? valueText(asRecord(part)?.name)
          : valueText(part),
      )
      .filter((part): part is string => Boolean(part));
    if (parts.length) return [...new Set(parts)].join(', ');
  }
  return null;
}

function salaryText(baseSalary: unknown) {
  const salary = asRecord(baseSalary);
  const value = asRecord(salary?.value);
  if (!salary) return null;
  const min = value ? valueText(value.minValue ?? value.value) : valueText(salary.value);
  const max = value ? valueText(value.maxValue) : null;
  const currency = valueText(salary.currency);
  const unit = value ? asRecord(value.unitText) : null;
  const unitText = value ? valueText(unit?.name ?? value.unitText) : null;
  const suffix = [currency, unitText].filter(Boolean).join(' / ');
  const amount = min && max && min !== max ? `${min}–${max}` : (min ?? max);
  return amount ? `${amount}${suffix ? ` ${suffix}` : ''}` : null;
}

export function parseJobListingPreview(html: string, url: URL): JobListingPreview {
  const job = extractJobPosting(html);
  const organization = asRecord(job?.hiringOrganization);
  const rawType = job?.employmentType;
  const employmentType = Array.isArray(rawType)
    ? rawType.map(valueText).filter(Boolean).join(', ') || null
    : valueText(rawType);
  const locationType = valueText(job?.jobLocationType)?.toUpperCase();
  const description = job?.description ? plainText(String(job.description)).slice(0, 12_000) : null;
  const title =
    valueText(job?.title) ??
    htmlMeta(html, 'og:title') ??
    html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1] ??
    null;

  return {
    source: url.hostname.toLowerCase(),
    url: url.toString(),
    title: title ? plainText(title).slice(0, 240) : null,
    company: valueText(organization?.name) ?? htmlMeta(html, 'og:site_name'),
    location: locationText(job?.jobLocation) ?? (locationType === 'TELECOMMUTE' ? 'Remote' : null),
    remote: locationType === 'TELECOMMUTE',
    employmentType,
    salary: salaryText(job?.baseSalary),
    postedAt: valueText(job?.datePosted),
    description:
      description ||
      (htmlMeta(html, 'description') ? plainText(htmlMeta(html, 'description')!) : null),
  };
}

@Injectable()
export class JobListingPreviewService {
  private readonly robotsCache = new Map<string, { body: string; expiresAt: number }>();

  async preview(rawUrl: unknown): Promise<JobListingPreview> {
    if (typeof rawUrl !== 'string' || rawUrl.length > 2000) {
      throw new BadRequestException('Enter a valid job listing URL.');
    }
    const requestedUrl = validateUrl(rawUrl);
    await this.assertRobotsAllows(requestedUrl);

    const { url, response } = await getPublicPage(requestedUrl, MAX_PAGE_BYTES, (redirectedUrl) =>
      this.assertRobotsAllows(redirectedUrl),
    );
    if (response.status < 200 || response.status >= 300) {
      throw new BadGatewayException(`The job site returned HTTP ${response.status}.`);
    }
    const contentType = response.headers['content-type'];
    if (typeof contentType !== 'string' || !/^text\/(html|xhtml)/i.test(contentType)) {
      throw new BadGatewayException('The submitted URL did not return an HTML job page.');
    }
    if (
      response.headers['content-encoding'] &&
      response.headers['content-encoding'] !== 'identity'
    ) {
      throw new BadGatewayException('The job site returned an unsupported compressed response.');
    }
    return parseJobListingPreview(response.body, url);
  }

  private async assertRobotsAllows(url: URL) {
    const cached = this.robotsCache.get(url.hostname);
    let robots = cached && cached.expiresAt > Date.now() ? cached.body : null;
    if (robots === null) {
      const robotsUrl = new URL('/robots.txt', url.origin);
      const { response } = await getPublicPage(robotsUrl, MAX_ROBOTS_BYTES);
      if (response.status === 404) {
        robots = '';
      } else if (response.status >= 200 && response.status < 300) {
        robots = response.body;
      } else {
        throw new ForbiddenException('The job site does not allow this preview request.');
      }
      this.robotsCache.set(url.hostname, { body: robots, expiresAt: Date.now() + ROBOTS_TTL_MS });
    }
    if (!robotsAllowsPath(robots, `${url.pathname}${url.search}`)) {
      throw new ForbiddenException('The job site robots.txt disallows previewing this page.');
    }
  }
}
