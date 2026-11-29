export type ContractSlug = 'direct-recruitment' | 'managed-staffing';

export interface FeeLineItem {
  item: string;
  amount: string;
  purpose: string;
}

export interface ContractSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ContractSpec {
  slug: ContractSlug;
  docRef: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  effectiveDate: string;
  verificationFee: string;
  validityLabel: string;
  billingModel: string;
  replacementWarranty: string;
  feeBreakdownTitle: string;
  feeBreakdownSummary: string;
  feeItems: FeeLineItem[];
  sections: ContractSection[];
}

export const CONTRACTS: Record<ContractSlug, ContractSpec> = {
  'direct-recruitment': {
    slug: 'direct-recruitment',
    docRef: 'DL-MSA-DR-2026-V2',
    shortTitle: 'Direct Recruitment Agreement',
    fullTitle: 'Dealo Talent Network — Direct Recruitment Master Service Agreement',
    subtitle:
      'Governs annual company verification, 6-point candidate vetting, permanent direct placement onto Client payroll, and the 90-day unconditional replacement guarantee.',
    effectiveDate: '29 November 2026',
    verificationFee: '₦100,000 / year',
    validityLabel: 'Valid for 12 consecutive months across all permanent roles',
    billingModel: 'Annual ₦100,000 company verification + agreed placement fee upon candidate start',
    replacementWarranty: '90-day unconditional free replacement',
    feeBreakdownTitle: 'Schedule A — Where Your ₦100,000 Annual Verification Fee Goes',
    feeBreakdownSummary:
      'One single payment unlocks 12 months of verified employer access across unlimited role briefs. Every naira directly funds real verification, field checks, and compliance infrastructure — never hidden margins.',
    feeItems: [
      {
        item: 'CAC & Corporate Identity Verification',
        amount: '₦15,000',
        purpose: 'Official CAC RC/BN registry lookup, director/signatory KYC check, and anti-fraud employer trust badge.',
      },
      {
        item: 'Physical Office & Premises Verification',
        amount: '₦20,000',
        purpose: 'On-ground or verified geo-location confirmation of employer workplace so candidates trust legitimate offers.',
      },
      {
        item: '6-Point Candidate Vetting & Field Checks',
        amount: '₦40,000',
        purpose: 'NIN/government ID validation, in-person residential address confirmation, guarantor outreach, and credential checks.',
      },
      {
        item: 'Compliance Dossier, ATS & 12-Month Access',
        amount: '₦25,000',
        purpose: 'Dedicated recruiter workflow, structured verification dossiers, interview scheduling, and 12 months of active hiring access.',
      },
    ],
    sections: [
      {
        heading: '1. Scope of Direct Recruitment Services',
        paragraphs: [
          'Dealo Talent Network ("Dealo") agrees to source, screen, verify, and shortlist candidates for permanent employment directly onto the payroll of the verified employer organization ("Client").',
          'Client retains sole authority over final interview selection, employment offers, compensation terms, statutory payroll deductions, and workplace management once a candidate commences work.',
        ],
      },
      {
        heading: '2. Annual Employer Verification & Onboarding Fee (₦100,000 / 12 Months)',
        paragraphs: [
          'Before Dealo deploys field vetting resources or releases verified shortlists, Client pays a one-time Annual Company Verification & Onboarding Fee of ₦100,000 (One Hundred Thousand Naira).',
          'This fee is valid for twelve (12) consecutive months from activation and covers verified employer status across all direct-hire role briefs submitted during that 12-month window. It is not charged per job unless Client requests bespoke executive or nationwide mass-vetting add-ons quoted separately in writing.',
        ],
        bullets: [
          'Activates Client’s Verified Employer badge across Dealo Jobs and talent outreach.',
          'Funds CAC/business verification, premises confirmation, and 6-point candidate vetting infrastructure.',
          'Non-refundable once verification checks commence, because third-party registry and field-agent costs are incurred immediately.',
        ],
      },
      {
        heading: '3. Placement Fee & Invoicing',
        paragraphs: [
          'In addition to the annual verification pass, a success-based placement fee (as stated in the role Order Form) becomes payable only when a Dealo-introduced candidate accepts Client’s offer and resumes duty.',
          'Invoices are payable within seven (7) business days of candidate start date unless otherwise stated in writing. All fees are exclusive of applicable Nigerian VAT and statutory taxes.',
        ],
      },
      {
        heading: '4. 90-Day Unconditional Replacement Guarantee',
        paragraphs: [
          'If a placed candidate resigns, fails probation for documented performance reasons, or is terminated for cause within ninety (90) calendar days of their start date, Dealo will source, vet, and provide a replacement candidate for the same role at zero additional placement fee.',
          'This guarantee requires that Client has paid all due invoices on time and did not materially alter the job duties, work location, or agreed remuneration after offer acceptance.',
        ],
      },
      {
        heading: '5. Candidate Attribution, Non-Circumvention & Partner Network',
        paragraphs: [
          'Any candidate introduced by Dealo or via a verified Dealo Partner Network channel remains attributed to Dealo for twelve (12) months from introduction. Client agrees not to directly or indirectly hire, contract, or refer an attributed candidate to an affiliate to bypass Dealo’s placement fee.',
          'Where a verified Dealo Partner sourced the candidate, Dealo settles the Partner’s revenue share directly from Dealo’s placement fee — Client never pays extra for partner-sourced talent.',
        ],
      },
      {
        heading: '6. Data Protection (NDPA) & Confidentiality',
        paragraphs: [
          'Both parties agree to process candidate CVs, NIN/identity records, guarantor statements, and verification dossiers strictly for lawful recruitment evaluation in compliance with the Nigeria Data Protection Act (NDPA).',
          'Client shall not sell, publish, or repurpose candidate personal data for unsolicited marketing or unrelated screening.',
        ],
      },
    ],
  },
  'managed-staffing': {
    slug: 'managed-staffing',
    docRef: 'DL-MSA-EOR-2026-V2',
    shortTitle: 'Managed Staffing (EOR) Agreement',
    fullTitle: 'Dealo Talent Network — Managed Staffing & Employer of Record (EOR) Agreement',
    subtitle:
      'Governs annual EOR company onboarding, 6-point worker verification, full payroll/PAYE/pension administration, consolidated monthly invoicing, and instant free replacements.',
    effectiveDate: '29 November 2026',
    verificationFee: '₦70,000 / year',
    validityLabel: 'Valid for 12 consecutive months across unlimited managed staff',
    billingModel: 'Annual ₦70,000 company onboarding + 1 consolidated monthly invoice (gross salary + statutory + management fee)',
    replacementWarranty: 'Continuous free replacement throughout active engagement',
    feeBreakdownTitle: 'Schedule A — Where Your ₦70,000 Annual Verification & EOR Onboarding Fee Goes',
    feeBreakdownSummary:
      'Managed Staffing carries a lower ₦70,000 annual verification fee because Dealo partners with you on an ongoing monthly basis. One payment covers 12 months of verified EOR status for your entire managed workforce.',
    feeItems: [
      {
        item: 'CAC & Corporate Compliance Check',
        amount: '₦15,000',
        purpose: 'CAC RC/BN verification, authorised signatory KYC, and employer workplace safety confirmation.',
      },
      {
        item: 'EOR Payroll, PAYE & Pension Account Setup',
        amount: '₦25,000',
        purpose: 'Dedicated payroll ledger provisioning, PAYE tax remittance scheduling, Pension RSA registration, and contract templates.',
      },
      {
        item: 'Candidate Vetting & Medical/Training Clearance',
        amount: '₦20,000',
        purpose: 'NIN validation, physical address check, guarantor verification, and role-specific medical or safety onboarding workflow.',
      },
      {
        item: 'Dedicated HR Partner & 12-Month Portal Access',
        amount: '₦10,000',
        purpose: 'Assigned Dealo HR operations contact, attendance/dispute desk, and 12 months of active managed-staffing access.',
      },
    ],
    sections: [
      {
        heading: '1. Scope of Managed Staffing (Employer of Record) Services',
        paragraphs: [
          'Under Managed Staffing, Dealo Talent Network ("Dealo") acts as the administrative Employer of Record for personnel deployed to perform day-to-day duties for the Client.',
          'Dealo handles recruitment, 6-point verification, employment contracting, monthly payroll disbursement, statutory PAYE tax and pension remittances, leave tracking, and HR dispute resolution while Client directs daily operational tasks.',
        ],
      },
      {
        heading: '2. Annual Verification & EOR Onboarding Fee (₦70,000 / 12 Months)',
        paragraphs: [
          'Prior to launching managed staffing deployment, Client pays an Annual Company Verification & EOR Onboarding Fee of ₦70,000 (Seventy Thousand Naira), valid for twelve (12) consecutive months.',
          'This single annual pass covers your company’s verified onboarding regardless of whether you deploy one (1) staff member or fifty (50) managed staff during the year.',
        ],
        bullets: [
          'Lower annual verification tier (₦70,000 vs ₦100,000 Direct) designed to reward ongoing managed partnerships.',
          'Covers CAC verification, payroll/PAYE/pension ledger onboarding, and candidate vetting setup.',
          'Non-refundable once corporate verification and EOR account provisioning commence.',
        ],
      },
      {
        heading: '3. Consolidated Monthly Billing & Payroll Funding',
        paragraphs: [
          'Dealo issues one consolidated monthly invoice covering: (a) worker gross compensation, (b) statutory employer contributions (Pension, NSITF/NHF where applicable), and (c) Dealo’s agreed monthly management fee per deployed staff member.',
          'Client agrees to fund the monthly invoice at least three (3) business days prior to the scheduled payroll run date to guarantee punctual salary payment to deployed staff.',
        ],
      },
      {
        heading: '4. Continuous Free Replacement & HR Management',
        paragraphs: [
          'If a deployed managed worker underperforms, breaches workplace policy, or exits during an active engagement, Dealo initiates a vetted replacement immediately at zero additional recruitment fee.',
          'All disciplinary notices, performance warnings, and offboarding procedures are coordinated through Dealo’s HR desk to keep Client fully compliant with Nigerian Labour Law.',
        ],
      },
      {
        heading: '5. Direct Conversion / Buyout & Non-Circumvention',
        paragraphs: [
          'Client may convert any managed worker onto Client’s direct payroll at any time upon written notice and settlement of the standard conversion fee stated in the active Order Form (typically waived or reduced after 12 consecutive months of managed billing).',
          'Client agrees not to directly hire or pay managed staff off-invoice during active deployment or within twelve (12) months of termination without Dealo’s written consent.',
        ],
      },
      {
        heading: '6. Data Protection (NDPA), Workplace Safety & Liability',
        paragraphs: [
          'Client agrees to maintain a safe, lawful working environment for deployed staff and to comply with applicable workplace health and safety standards.',
          'Both parties handle payroll, identity, and verification records in strict compliance with the Nigeria Data Protection Act (NDPA).',
        ],
      },
    ],
  },
};

export function getContractSpec(slug: string): ContractSpec | null {
  if (slug === 'direct-recruitment' || slug === 'managed-staffing') {
    return CONTRACTS[slug];
  }
  return null;
}
