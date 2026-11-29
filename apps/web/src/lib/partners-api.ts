import { apiFetch } from '@/lib/api';

export type PartnerApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type PartnerTier = 'STARTER' | 'GROWTH' | 'PRO';
export type ChannelBridgePlatform =
  | 'TELEGRAM'
  | 'WHATSAPP'
  | 'LINKEDIN'
  | 'X_TWITTER'
  | 'FACEBOOK'
  | 'WEB_LINK'
  | 'CUSTOM_WEBHOOK';
export type BridgeSubmissionStatus =
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'REJECTED_SCAM'
  | 'REJECTED_INCOMPLETE';
export type PartnerPayoutStatus = 'HOLDING_90D' | 'ELIGIBLE' | 'PAID' | 'CANCELLED_REPLACEMENT';

export interface PartnerApplicationInput {
  fullName: string;
  businessName?: string;
  email: string;
  phone: string;
  platform: ChannelBridgePlatform;
  channelName: string;
  channelUrl: string;
  audienceSize?: string;
  samplePostUrls: string[];
  idType: 'NIN' | 'CAC' | 'DRIVERS_LICENSE' | 'PASSPORT';
  idNumber: string;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  agreedToTerms: boolean;
}

export interface PartnerApplicationRecord extends PartnerApplicationInput {
  id: string;
  userId?: string | null;
  status: PartnerApplicationStatus;
  tier: PartnerTier;
  reviewNotes?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface PartnerChannelRecord {
  id: string;
  userId: string;
  platform: ChannelBridgePlatform;
  name: string;
  handleOrUrl: string;
  externalChannelId?: string | null;
  webhookSecret: string;
  verifyToken: string;
  autoPublish: boolean;
  isActive: boolean;
  lastSyncedAt?: string | null;
  totalImported: number;
  createdAt: string;
}

export interface BridgeSubmissionRecord {
  id: string;
  partnerUserId: string;
  channelId?: string | null;
  platform: ChannelBridgePlatform;
  rawText: string;
  sourceUrl?: string | null;
  parsedTitle: string;
  parsedCompany: string;
  parsedLocation: string;
  parsedSalary?: string | null;
  parsedEmploymentType: string;
  parsedWorkArrangement: 'ONSITE' | 'HYBRID' | 'REMOTE';
  parsedDescription: string;
  parsedMustHaves: string[];
  safetyScore: number;
  safetyFlags: string[];
  status: BridgeSubmissionStatus;
  publishedJobId?: string | null;
  reviewNote?: string | null;
  createdAt: string;
}

export interface ParsedBridgePreview {
  title: string;
  company: string;
  location: string;
  salary: string | null;
  employmentType: string;
  workArrangement: 'ONSITE' | 'HYBRID' | 'REMOTE';
  description: string;
  mustHaves: string[];
  safetyScore: number;
  safetyFlags: string[];
  isScamRejected: boolean;
}

export interface ScopedPartnerApplicant {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  location: string;
  source: string;
  status: 'Applied' | 'Shortlisted' | 'Interviewing' | 'Hired' | 'Closed';
  hasCv: boolean;
  appliedAt: string;
}

export interface PartnerPayoutRecord {
  id: string;
  partnerUserId: string;
  candidateName: string;
  roleTitle: string;
  employerFeeMinor: number;
  partnerSharePct: number;
  partnerAmountMinor: number;
  currency: string;
  status: PartnerPayoutStatus;
  hiredAt: string;
  holdEndsAt: string;
  paidAt?: string | null;
  paymentRef?: string | null;
  notes?: string | null;
}

export interface PartnerDashboardResponse {
  isStaff: boolean;
  tier: PartnerTier;
  sharePct: number;
  application: PartnerApplicationRecord | null;
  stats: {
    connectedChannels: number;
    totalSubmissions: number;
    publishedJobs: number;
    pendingReview: number;
    rejectedScam: number;
    totalApplicants: number;
    hiredCount: number;
    holdingMinor: number;
    eligibleMinor: number;
    paidMinor: number;
  };
  channels: PartnerChannelRecord[];
  submissions: BridgeSubmissionRecord[];
  jobs: Array<{
    id: string;
    title: string;
    location: string;
    status: string;
    publishedAt?: string | null;
    createdAt: string;
    _count: { applications: number };
  }>;
  scopedApplicants: ScopedPartnerApplicant[];
  payouts: PartnerPayoutRecord[];
}

export const partnersApi = {
  apply(input: PartnerApplicationInput) {
    return apiFetch<{ id: string; status: PartnerApplicationStatus; tier: PartnerTier; message: string }>(
      '/partners/apply',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    );
  },

  myApplication() {
    return apiFetch<{ isApprovedPartner: boolean; application: PartnerApplicationRecord | null }>(
      '/partners/me/application',
    );
  },

  dashboard() {
    return apiFetch<PartnerDashboardResponse>('/partners/dashboard');
  },

  listApplications(status?: PartnerApplicationStatus) {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiFetch<PartnerApplicationRecord[]>(`/partners/applications${qs}`);
  },

  reviewApplication(
    id: string,
    payload: { status: PartnerApplicationStatus; tier?: PartnerTier; reviewNotes?: string },
  ) {
    return apiFetch<PartnerApplicationRecord>(`/partners/applications/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  verifyKyc(id: string) {
    return apiFetch<{
      provider: string;
      mode: string;
      verified: boolean;
      idType: string;
      matchedName?: string;
      message: string;
      checkedAt: string;
    }>(`/partners/applications/${id}/verify-kyc`, {
      method: 'POST',
    });
  },

  createChannel(payload: {
    platform: ChannelBridgePlatform;
    name: string;
    handleOrUrl: string;
    externalChannelId?: string;
  }) {
    return apiFetch<PartnerChannelRecord>('/partners/channels', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  toggleChannel(id: string, isActive: boolean) {
    return apiFetch<PartnerChannelRecord>(`/partners/channels/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  deleteChannel(id: string) {
    return apiFetch<{ ok: boolean }>(`/partners/channels/${id}`, {
      method: 'DELETE',
    });
  },

  previewBridge(rawText: string, fallbackCompany?: string) {
    return apiFetch<ParsedBridgePreview>('/partners/bridge/preview', {
      method: 'POST',
      body: JSON.stringify({ rawText, fallbackCompany }),
    });
  },

  ingestBridge(payload: {
    platform: ChannelBridgePlatform;
    channelId?: string;
    rawText: string;
    sourceUrl?: string;
    companyOverride?: string;
    titleOverride?: string;
    locationOverride?: string;
  }) {
    return apiFetch<BridgeSubmissionRecord>('/partners/bridge/ingest', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  reviewSubmission(
    id: string,
    payload: {
      decision: 'PUBLISH' | 'REJECT_SCAM' | 'REJECT_INCOMPLETE';
      reviewNote?: string;
      title?: string;
      location?: string;
    },
  ) {
    return apiFetch<{ submission: BridgeSubmissionRecord }>(`/partners/bridge/submissions/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
