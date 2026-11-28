import {
  isAllowedHost,
  isPublicIpv4,
  parseJobListingPreview,
  robotsAllowsPath,
} from './job-listing-preview.service';

describe('job listing preview helpers', () => {
  it('accepts supported hosts without accepting lookalike domains', () => {
    expect(isAllowedHost('www.jobberman.com')).toBe(true);
    expect(isAllowedHost('jobs.fuzu.com')).toBe(true);
    expect(isAllowedHost('jobberman.com.attacker.example')).toBe(false);
    expect(isAllowedHost('example.com')).toBe(false);
  });

  it('rejects private and reserved IPv4 addresses', () => {
    expect(isPublicIpv4('8.8.8.8')).toBe(true);
    expect(isPublicIpv4('127.0.0.1')).toBe(false);
    expect(isPublicIpv4('169.254.10.2')).toBe(false);
    expect(isPublicIpv4('192.168.1.1')).toBe(false);
  });

  it('honours robots.txt disallow rules and more-specific allow rules', () => {
    const robots = `User-agent: *
Disallow: /jobs
Allow: /jobs/public
Disallow: /jobs/public?preview=`;
    expect(robotsAllowsPath(robots, '/jobs/private')).toBe(false);
    expect(robotsAllowsPath(robots, '/jobs/public/123')).toBe(true);
    expect(robotsAllowsPath(robots, '/jobs/public?preview=1')).toBe(false);
    expect(robotsAllowsPath(robots, '/about')).toBe(true);
  });

  it('extracts a JobPosting preview without exposing email fields', () => {
    const html = `<html><script type="application/ld+json">
      {"@context":"https://schema.org","@type":"JobPosting","title":"Finance Officer",
       "description":"<p>Manage payroll and reporting</p><img src=x onerror=alert(1)>",
       "hiringOrganization":{"@type":"Organization","name":"Example Ltd","email":"recruiter@example.com"},
       "jobLocation":{"address":{"addressLocality":"Lagos","addressCountry":"Nigeria"}},
       "employmentType":["FULL_TIME","CONTRACT"],"datePosted":"2026-11-01",
       "baseSalary":{"currency":"NGN","value":{"minValue":400000,"maxValue":600000,"unitText":"MONTH"}}}
      </script></html>`;

    const preview = parseJobListingPreview(
      html,
      new URL('https://www.jobberman.com/jobs/finance-officer'),
    );

    expect(preview).toMatchObject({
      source: 'www.jobberman.com',
      title: 'Finance Officer',
      company: 'Example Ltd',
      location: 'Lagos, Nigeria',
      remote: false,
      employmentType: 'FULL_TIME, CONTRACT',
      salary: '400000–600000 NGN / MONTH',
      postedAt: '2026-11-01',
      description: 'Manage payroll and reporting',
    });
    expect(preview).not.toHaveProperty('email');
  });
});
