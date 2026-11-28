import { WorkArrangement } from '@prisma/client';

export interface ParsedBridgePost {
  title: string;
  company: string;
  location: string;
  salary: string | null;
  employmentType: string;
  workArrangement: WorkArrangement;
  description: string;
  mustHaves: string[];
  safetyScore: number;
  safetyFlags: string[];
  isScamRejected: boolean;
}

const FEE_SCAM_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\b(registration|application|form|processing|training|interview|clearance|medical)\s+fee\b/i,
    reason: 'Mentions an applicant fee — Dealo strictly forbids charging job seekers.',
  },
  {
    pattern: /\bpay\s+(₦|ngn|naira|\$|usd)?\s*\d[\d,]*/i,
    reason: 'Requests payment from applicants.',
  },
  {
    pattern: /\b(send|transfer|deposit)\s+(money|cash|₦|ngn|naira|\d[\d,]*)/i,
    reason: 'Requests money transfer or deposit from candidates.',
  },
  {
    pattern: /\b(guaranteed\s+visa|pay\s+before\s+interview|refundable\s+deposit|buy\s+form)\b/i,
    reason: 'Matches high-risk advance-fee recruitment phrasing.',
  },
  {
    pattern: /\b(make\s+₦?\d+\s+(daily|weekly)\s+from\s+home|investment\s+scheme|referral\s+bonus\s+only)\b/i,
    reason: 'Matches pyramid/MLM or fake work-from-home spam.',
  },
];

const NIGERIA_LOCATIONS = [
  'Lagos',
  'Abuja',
  'Port Harcourt',
  'Ibadan',
  'Kano',
  'Enugu',
  'Benin City',
  'Ogun',
  'Lekki',
  'Victoria Island',
  'Ikeja',
  'Yaba',
  'Surulere',
  'Ikoyi',
  'Ajah',
  'Gwarinpa',
  'Wuse',
  'Maitama',
  'Asaba',
  'Uyo',
  'Calabar',
  'Kaduna',
  'Owerri',
  'Abeokuta',
  'Warri',
  'Remote',
];

function extractField(lines: string[], labels: string[]): string | null {
  for (const line of lines) {
    for (const label of labels) {
      const re = new RegExp(`^[*_•\\-\\s]*${label}\\s*[:\\-–—]\\s*(.+)$`, 'i');
      const match = line.match(re);
      if (match?.[1]) {
        return match[1].replace(/[*_`]/g, '').trim();
      }
    }
  }
  return null;
}

function detectLocation(text: string, explicit: string | null): string {
  if (explicit && explicit.length >= 2) return explicit.slice(0, 120);
  for (const city of NIGERIA_LOCATIONS) {
    const re = new RegExp(`\\b${city.replace(/\s+/g, '\\s+')}\\b`, 'i');
    if (re.test(text)) {
      return city === 'Remote' ? 'Remote (Nigeria)' : `${city}, Nigeria`;
    }
  }
  return 'Nigeria';
}

function detectWorkArrangement(text: string): WorkArrangement {
  if (/\b(fully\s+remote|100%\s+remote|work\s+from\s+home|remote\s+only|remote)\b/i.test(text)) {
    if (/\bhybrid\b/i.test(text)) return WorkArrangement.HYBRID;
    return WorkArrangement.REMOTE;
  }
  if (/\bhybrid\b/i.test(text)) return WorkArrangement.HYBRID;
  return WorkArrangement.ONSITE;
}

function detectEmploymentType(text: string): string {
  if (/\b(intern|internship|siwes|nysc)\b/i.test(text)) return 'INTERNSHIP';
  if (/\b(contract|freelance|short[\s-]term|temporary)\b/i.test(text)) return 'CONTRACT';
  if (/\b(part[\s-]time|shift)\b/i.test(text)) return 'PART_TIME';
  return 'FULL_TIME';
}

function extractSalary(text: string, explicit: string | null): string | null {
  if (explicit && explicit.length >= 2) return explicit.slice(0, 80);
  const match = text.match(
    /(₦|NGN|Naira|\$|USD)\s?\d[\d,.]*(?:\s?[kKmM])?(?:\s?[-–—to]+\s?(?:₦|NGN|\$|USD)?\s?\d[\d,.]*(?:\s?[kKmM])?)?(?:\s?\/?\s?(?:month|mo|yr|year|annum|weekly|week))?/i,
  );
  return match ? match[0].trim() : null;
}

function extractMustHaves(lines: string[]): string[] {
  const items: string[] = [];
  let inReqSection = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^(requirements?|qualifications?|must[\s-]haves?|skills?|what you need)\b/i.test(line)) {
      inReqSection = true;
      continue;
    }
    if (inReqSection && /^(how to apply|apply|benefits|salary|about|responsibilities)\b/i.test(line)) {
      inReqSection = false;
      continue;
    }
    if (inReqSection || /^[•\-*✅✔▪]\s+/.test(line)) {
      const cleaned = line.replace(/^[•\-*✅✔▪\d.)]+\s*/, '').replace(/[*_`]/g, '').trim();
      if (cleaned.length >= 6 && cleaned.length <= 160) {
        items.push(cleaned);
      }
    }
    if (items.length >= 6) break;
  }
  return items;
}

/**
 * Parses a raw Telegram, WhatsApp, X, LinkedIn, or pasted job post into a structured
 * Dealo listing candidate and runs the automated anti-scam & quality safety gate.
 */
export function parseAndVerifyBridgePost(rawText: string, fallbackCompany = 'Verified Partner Employer'): ParsedBridgePost {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const explicitTitle = extractField(lines, [
    'role',
    'position',
    'job title',
    'title',
    'vacancy',
    'hiring',
    'we are hiring',
    'job',
  ]);
  const explicitCompany = extractField(lines, ['company', 'employer', 'organization', 'organisation', 'client', 'firm']);
  const explicitLocation = extractField(lines, ['location', 'city', 'state', 'address', 'work location']);
  const explicitSalary = extractField(lines, ['salary', 'pay', 'compensation', 'remuneration', 'budget', 'stipend']);

  let title = explicitTitle;
  if (!title) {
    const firstLine = (lines[0] ?? '').replace(/[*_`#🚨🔥📢💼✨]+/g, '').trim();
    const cleanedFirst = firstLine
      .replace(/^(we are hiring|now hiring|urgent hiring|job vacancy|vacancy|hiring)\s*[:\-–—!]?\s*/i, '')
      .trim();
    title = cleanedFirst.length >= 3 && cleanedFirst.length <= 100 ? cleanedFirst : 'Open Role (Review Title)';
  }

  const company = explicitCompany || fallbackCompany;
  const location = detectLocation(normalized, explicitLocation);
  const workArrangement = detectWorkArrangement(normalized);
  const employmentType = detectEmploymentType(normalized);
  const salary = extractSalary(normalized, explicitSalary);
  const mustHaves = extractMustHaves(lines);

  const safetyFlags: string[] = [];
  let isScamRejected = false;
  let safetyScore = 95;

  for (const rule of FEE_SCAM_PATTERNS) {
    if (rule.pattern.test(normalized)) {
      safetyFlags.push(rule.reason);
      isScamRejected = true;
      safetyScore = Math.min(safetyScore, 10);
    }
  }

  if (normalized.length < 60) {
    safetyFlags.push('Post is very short (< 60 chars) — needs fuller role details before going live.');
    safetyScore -= 25;
  }

  if (!explicitCompany) {
    safetyFlags.push('Employer name was not explicitly listed — staff will confirm before publishing.');
    safetyScore -= 10;
  }

  if (!salary) {
    safetyFlags.push('No salary or pay range detected.');
    safetyScore -= 5;
  }

  if (/wa\.me\/|chat\.whatsapp\.com|t\.me\//i.test(normalized) && !/\b(apply|email|@)\b/i.test(normalized)) {
    safetyFlags.push('Contains direct DM/group link — Dealo will replace apply action with Dealo ATS Easy Apply.');
    safetyScore -= 10;
  }

  safetyScore = Math.max(0, Math.min(100, safetyScore));

  return {
    title: title.slice(0, 120),
    company: company.slice(0, 120),
    location,
    salary,
    employmentType,
    workArrangement,
    description: normalized.slice(0, 8000),
    mustHaves,
    safetyScore,
    safetyFlags,
    isScamRejected,
  };
}
