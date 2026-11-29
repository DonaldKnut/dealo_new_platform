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
    docRef: 'DL-MSA-DR-2026-V3',
    shortTitle: 'Direct Recruitment Agreement',
    fullTitle: 'Dealo Talent Network — Direct Recruitment Master Service Agreement',
    subtitle:
      'Governs per-recruitment processing & verification, 6-point candidate field checks, permanent direct placement onto Client payroll, Dealo pipeline control, and the 90-day replacement guarantee.',
    effectiveDate: '29 November 2026',
    verificationFee: '₦100,000 / recruitment',
    validityLabel: 'Payable upfront for each Direct Recruitment request initiated by Client',
    billingModel: '₦100,000 processing fee per recruitment + agreed placement fee upon candidate start',
    replacementWarranty: '90-day unconditional free replacement',
    feeBreakdownTitle: 'Schedule A — Where Your ₦100,000 Processing & Verification Fee Goes',
    feeBreakdownSummary:
      'Paid each time Client initiates a Direct Recruitment request. Every naira funds real, manual field verification, corporate compliance checks, and recruiter execution managed end-to-end by Dealo.',
    feeItems: [
      {
        item: 'Employer & Role Compliance Check',
        amount: '₦15,000',
        purpose: 'CAC RC/BN verification, signatory KYC, and role legitimacy check so top candidates trust the offer.',
      },
      {
        item: 'Physical Address & Field Verification',
        amount: '₦25,000',
        purpose: 'In-person residential address confirmation and workplace verification by Dealo field officers.',
      },
      {
        item: '6-Point Candidate ID & Guarantor Vetting',
        amount: '₦40,000',
        purpose: 'NIN/government ID validation, guarantor outreach, employment history checks, and credential verification.',
      },
      {
        item: 'Curated Shortlist Dossier & Coordination',
        amount: '₦20,000',
        purpose: 'Dealo recruiter screening, structured verification dossiers, interview scheduling, and offer follow-through.',
      },
    ],
    sections: [
      {
        heading: '1. Scope of Direct Recruitment & Dealo Operational Control',
        paragraphs: [
          'Dealo Talent Network ("Dealo") sources, manually verifies, screens, and shortlists candidates for permanent employment directly onto the payroll of the Client organization ("Client").',
          'Dealo retains exclusive operational control over its internal Applicant Tracking System (ATS), screening workflows, and recruitment contracts. Employers do not access Dealo’s internal ATS directly; instead, Dealo delivers curated, verified candidate dossiers, interview schedules, and placement documentation directly to Client.',
        ],
      },
      {
        heading: '2. Per-Recruitment Processing & Verification Fee (₦100,000)',
        paragraphs: [
          'Each time Client initiates a Direct Recruitment request, Client pays a Processing & Verification Fee of ₦100,000 (One Hundred Thousand Naira) upfront before Dealo deploys field vetting resources and begins sourcing.',
          'This fee is payable per recruitment request. Where a single brief requests multiple headcount or specialised nationwide mass vetting, Dealo confirms any adjusted processing quote in writing prior to work commencing.',
        ],
        bullets: [
          'Payable per recruitment request to fund real manual vetting, NIN/ID checks, and physical address visits.',
          'Ensures only serious, verified employers engage Dealo’s recruitment team and talent pool.',
          'Non-refundable once verification and sourcing work commence, as third-party registry and field costs are incurred immediately.',
        ],
      },
      {
        heading: '3. Placement Fee & Invoicing',
        paragraphs: [
          'In addition to the ₦100,000 per-recruitment processing fee, a success-based placement fee (confirmed in the role Order Form) becomes payable when a Dealo-introduced candidate accepts Client’s offer and resumes duty.',
          'Invoices are payable within seven (7) business days of candidate start date unless stated otherwise in writing. All fees are exclusive of applicable Nigerian VAT and statutory taxes.',
        ],
      },
      {
        heading: '4. 90-Day Unconditional Replacement Guarantee',
        paragraphs: [
          'If a placed candidate resigns, fails probation for documented performance reasons, or is terminated for cause within ninety (90) calendar days of their start date, Dealo will source, verify, and provide a replacement candidate for the same role at zero additional placement fee.',
          'This guarantee requires that Client has settled all due invoices on time and has not materially altered the agreed role duties, work location, or compensation after offer acceptance.',
        ],
      },
      {
        heading: '5. Candidate Attribution, Non-Circumvention & Partner Network',
        paragraphs: [
          'Any candidate introduced by Dealo or bridged through a verified Dealo Partner channel remains attributed to Dealo for twelve (12) months from introduction. Client agrees not to directly or indirectly hire, contract, or refer an attributed candidate to an affiliate to bypass Dealo’s fees.',
          'Where a verified Dealo Partner sourced the candidate, Dealo settles the Partner’s revenue share directly from Dealo’s placement fee — Client never pays extra for partner-sourced talent.',
        ],
      },
      {
        heading: '6. Data Protection (NDPA) & Confidentiality',
        paragraphs: [
          'Both parties process candidate CVs, NIN/identity records, guarantor statements, and verification dossiers strictly for lawful recruitment evaluation in compliance with the Nigeria Data Protection Act (NDPA).',
          'Client shall not sell, publish, or repurpose candidate personal data for unsolicited marketing or unrelated screening.',
        ],
      },
    ],
  },
  'managed-staffing': {
    slug: 'managed-staffing',
    docRef: 'DL-MSA-EOR-2026-V3',
    shortTitle: 'Managed Staffing (EOR) Agreement',
    fullTitle: 'Dealo Talent Network — Managed Staffing & Employer of Record (EOR) Agreement',
    subtitle:
      'Governs per-recruitment Managed Staffing processing, 6-point worker verification, full EOR payroll/PAYE/pension administration, consolidated monthly billing, and continuous free replacements.',
    effectiveDate: '29 November 2026',
    verificationFee: '₦70,000 / recruitment',
    validityLabel: 'Payable upfront for each Managed Staffing recruitment request initiated by Client',
    billingModel: '₦70,000 processing fee per recruitment + 1 consolidated monthly invoice (salary + statutory + management fee)',
    replacementWarranty: 'Continuous free replacement throughout active engagement',
    feeBreakdownTitle: 'Schedule A — Where Your ₦70,000 Managed Staffing Processing Fee Goes',
    feeBreakdownSummary:
      'Paid each time Client initiates a Managed Staffing recruitment request. Managed Staffing carries a lower ₦70,000 processing fee (compared to ₦100,000 Direct) because Dealo partners with you on an ongoing monthly basis.',
    feeItems: [
      {
        item: 'Employer & Workplace Compliance Check',
        amount: '₦15,000',
        purpose: 'CAC RC/BN verification, signatory KYC, and workplace readiness check prior to staff deployment.',
      },
      {
        item: 'EOR Payroll, PAYE & Pension Onboarding',
        amount: '₦20,000',
        purpose: 'Worker payroll enrolment, PAYE tax registration, Pension RSA setup, and compliant EOR employment contract.',
      },
      {
        item: '6-Point Candidate Vetting & Clearance',
        amount: '₦25,000',
        purpose: 'NIN validation, physical address confirmation, guarantor verification, and role-specific medical/safety clearance.',
      },
      {
        item: 'Dedicated HR Desk & Deployment Setup',
        amount: '₦10,000',
        purpose: 'Assigned Dealo HR operations partner, attendance/dispute workflow, and Day-1 deployment coordination.',
      },
    ],
    sections: [
      {
        heading: '1. Scope of Managed Staffing (EOR) & Dealo Control',
        paragraphs: [
          'Under Managed Staffing, Dealo Talent Network ("Dealo") acts as the administrative Employer of Record for personnel deployed to perform day-to-day duties for the Client.',
          'Dealo retains full control of sourcing, internal ATS tracking, employment contracting, payroll disbursement, statutory PAYE/pension remittances, and HR dispute management while Client directs daily operational tasks.',
        ],
      },
      {
        heading: '2. Per-Recruitment Processing & Onboarding Fee (₦70,000)',
        paragraphs: [
          'Each time Client initiates a Managed Staffing recruitment request, Client pays a Processing & Onboarding Fee of ₦70,000 (Seventy Thousand Naira) upfront prior to sourcing, verification, and EOR contract provisioning.',
          'For bulk crew deployments (5+ workers under one brief), Dealo may confirm a volume processing quote in writing inside the Order Form.',
        ],
        bullets: [
          'Lower processing tier (₦70,000 vs ₦100,000 Direct) designed to reward ongoing managed partnerships.',
          'Funds CAC checks, 6-point worker verification, medical/safety clearance, and EOR payroll/tax onboarding.',
          'Non-refundable once verification and sourcing work commence.',
        ],
      },
      {
        heading: '3. Consolidated Monthly Billing & Payroll Funding',
        paragraphs: [
          'Dealo issues one consolidated monthly invoice covering: (a) worker gross compensation, (b) statutory employer contributions (Pension, NSITF/NHF where applicable), and (c) Dealo’s agreed monthly management fee per deployed staff member.',
          'Client agrees to fund the monthly invoice at least three (3) business days prior to the scheduled payroll run date to guarantee punctual salary disbursement to deployed staff.',
        ],
      },
      {
        heading: '4. Continuous Free Replacement & HR Management',
        paragraphs: [
          'If a deployed managed worker underperforms, breaches workplace policy, or exits during an active engagement, Dealo initiates a vetted replacement promptly at zero additional recruitment processing fee.',
          'All disciplinary notices, performance warnings, and offboarding steps are managed exclusively through Dealo’s HR desk in compliance with Nigerian Labour Law.',
        ],
      },
      {
        heading: '5. Direct Conversion / Buyout & Non-Circumvention',
        paragraphs: [
          'Client may convert a managed worker onto Client’s direct payroll upon written notice and settlement of the standard conversion fee stated in the active Order Form.',
          'Client agrees not to directly hire, contract, or pay managed staff off-invoice during active deployment or within twelve (12) months of termination without Dealo’s written consent.',
        ],
      },
      {
        heading: '6. Data Protection (NDPA), Workplace Safety & Liability',
        paragraphs: [
          'Client agrees to maintain a safe, lawful working environment for deployed staff and to comply with applicable workplace health and safety standards.',
          'Both parties handle payroll, identity, and verification records strictly under the Nigeria Data Protection Act (NDPA).',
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
