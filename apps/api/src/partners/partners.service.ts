import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BridgeSubmissionStatus,
  ChannelBridgePlatform,
  JobStatus,
  PartnerApplicationStatus,
  PartnerPayoutStatus,
  PartnerTier,
  RoleFamily,
  UserRole,
} from '@prisma/client';
import { randomBytes } from 'crypto';

import type { AuthUser } from '../auth/auth.types';
import { normalizeEmail } from '../common/normalize-email';
import { PrismaService } from '../prisma/prisma.service';
import { KycVerifierService } from './kyc-verifier.service';
import { parseAndVerifyBridgePost } from './partners.parser';

export const TIER_SHARE_PCT: Record<PartnerTier, number> = {
  STARTER: 15,
  GROWTH: 25,
  PRO: 35,
};

const STAFF_ROLES = new Set<UserRole>([
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.RECRUITER,
  UserRole.OPERATIONS,
]);

function isStaff(user: AuthUser): boolean {
  return user.roles.some((r) => STAFF_ROLES.has(r));
}

function isPartnerOrStaff(user: AuthUser): boolean {
  return isStaff(user) || user.roles.includes(UserRole.JOB_PARTNER);
}

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'role'}-${randomBytes(3).toString('hex')}`;
}

/** Map detailed ATS stages to coarse, privacy-safe statuses for partners. */
function coarseApplicantStatus(stage: string, status: string): 'Applied' | 'Shortlisted' | 'Interviewing' | 'Hired' | 'Closed' {
  if (status === 'HIRED') return 'Hired';
  if (status === 'REJECTED' || status === 'WITHDRAWN') return 'Closed';
  const s = stage.toLowerCase();
  if (s.includes('hire') || s.includes('offer')) return 'Hired';
  if (s.includes('interview') || s.includes('assess') || s.includes('trial')) return 'Interviewing';
  if (s.includes('shortlist') || s.includes('screen') || s.includes('review')) return 'Shortlisted';
  return 'Applied';
}

@Injectable()
export class PartnersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly kycVerifier: KycVerifierService,
  ) {}

  // --------------------------------------------------------------------------
  // 1. Partner Onboarding / Verification Application
  // --------------------------------------------------------------------------

  async submitApplication(
    dto: {
      fullName: string;
      businessName?: string;
      email: string;
      phone: string;
      platform: ChannelBridgePlatform;
      channelName: string;
      channelUrl: string;
      audienceSize?: string;
      samplePostUrls: string[];
      idType: string;
      idNumber: string;
      bankName?: string;
      accountNumber?: string;
      accountName?: string;
      agreedToTerms: boolean;
    },
    user?: AuthUser,
  ) {
    if (!dto.agreedToTerms) {
      throw new BadRequestException('You must agree to the Partner Terms, no-fee rule, and candidate ownership policy.');
    }

    const email = normalizeEmail(dto.email);
    const existingPending = await this.prisma.partnerApplication.findFirst({
      where: { email, status: PartnerApplicationStatus.PENDING },
    });

    if (existingPending) {
      throw new ConflictException('A partner application for this email is already under review.');
    }

    const app = await this.prisma.partnerApplication.create({
      data: {
        userId: user?.id ?? null,
        email,
        fullName: dto.fullName.trim(),
        businessName: dto.businessName?.trim() || null,
        phone: dto.phone.trim(),
        platform: dto.platform,
        channelName: dto.channelName.trim(),
        channelUrl: dto.channelUrl.trim(),
        audienceSize: dto.audienceSize?.trim() || null,
        samplePostUrls: dto.samplePostUrls.map((u) => u.trim()).filter(Boolean).slice(0, 10),
        idType: dto.idType.trim(),
        idNumber: dto.idNumber.trim(),
        bankName: dto.bankName?.trim() ?? '',
        accountNumber: dto.accountNumber?.trim() ?? '',
        accountName: dto.accountName?.trim() ?? '',
        agreedToTerms: true,
        status: PartnerApplicationStatus.PENDING,
        tier: PartnerTier.STARTER,
      },
    });

    return {
      id: app.id,
      status: app.status,
      tier: app.tier,
      createdAt: app.createdAt,
      message: 'Application received. Our team reviews channel quality and ID within 24–48 hours.',
    };
  }

  async getMyApplication(user: AuthUser) {
    const app = await this.prisma.partnerApplication.findFirst({
      where: {
        OR: [{ userId: user.id }, { email: normalizeEmail(user.email) }],
      },
      orderBy: { createdAt: 'desc' },
    });
    return {
      isApprovedPartner: isPartnerOrStaff(user),
      application: app,
    };
  }

  async listApplications(user: AuthUser, status?: PartnerApplicationStatus) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');
    return this.prisma.partnerApplication.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  /** Staff: run pay-per-lookup NIN / CAC verification on a single partner application. */
  async verifyApplicationKyc(user: AuthUser, applicationId: string) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');
    const app = await this.prisma.partnerApplication.findUnique({ where: { id: applicationId } });
    if (!app) throw new NotFoundException('Partner application not found.');

    const result = await this.kycVerifier.verifyPartnerId({
      idType: app.idType,
      idNumber: app.idNumber,
      fullName: app.fullName,
    });

    const noteLine = `[KYC ${result.mode} · ${result.provider}] ${result.message}`;
    await this.prisma.partnerApplication.update({
      where: { id: applicationId },
      data: {
        reviewNotes: app.reviewNotes ? `${app.reviewNotes}\n${noteLine}` : noteLine,
      },
    });

    return result;
  }

  async reviewApplication(
    user: AuthUser,
    applicationId: string,
    dto: {
      status: PartnerApplicationStatus;
      tier?: PartnerTier;
      reviewNotes?: string;
    },
  ) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');

    const app = await this.prisma.partnerApplication.findUnique({ where: { id: applicationId } });
    if (!app) throw new NotFoundException('Partner application not found.');

    const updated = await this.prisma.partnerApplication.update({
      where: { id: applicationId },
      data: {
        status: dto.status,
        tier: dto.tier ?? app.tier,
        reviewNotes: dto.reviewNotes?.trim() || null,
        reviewedById: user.id,
        reviewedAt: new Date(),
      },
    });

    // When approved, automatically grant JOB_PARTNER role and provision their first channel bridge.
    if (dto.status === PartnerApplicationStatus.APPROVED) {
      const targetUser = app.userId
        ? await this.prisma.user.findUnique({ where: { id: app.userId } })
        : await this.prisma.user.findUnique({ where: { email: app.email } });

      if (targetUser) {
        let partnerRole = await this.prisma.role.findUnique({ where: { code: UserRole.JOB_PARTNER } });
        if (!partnerRole) {
          partnerRole = await this.prisma.role.create({
            data: { code: UserRole.JOB_PARTNER, name: 'Job Partner', description: 'Verified Dealo Job Partner' },
          });
        }

        const existingAssignment = await this.prisma.userRoleAssignment.findFirst({
          where: { userId: targetUser.id, roleId: partnerRole.id },
        });
        if (!existingAssignment) {
          await this.prisma.userRoleAssignment.create({
            data: { userId: targetUser.id, roleId: partnerRole.id },
          });
        }

        const existingChannel = await this.prisma.partnerChannel.findFirst({
          where: { userId: targetUser.id, handleOrUrl: app.channelUrl },
        });
        if (!existingChannel) {
          await this.prisma.partnerChannel.create({
            data: {
              userId: targetUser.id,
              platform: app.platform,
              name: app.channelName,
              handleOrUrl: app.channelUrl,
              webhookSecret: `dlb_${randomBytes(18).toString('hex')}`,
              verifyToken: `dlv_${randomBytes(12).toString('hex')}`,
              autoPublish: false,
              isActive: true,
            },
          });
        }
      }
    }

    return updated;
  }

  // --------------------------------------------------------------------------
  // 2. Partner Dashboard (Dedicated, Scoped, Privacy-Safe)
  // --------------------------------------------------------------------------

  async getPartnerDashboard(user: AuthUser) {
    if (!isPartnerOrStaff(user)) {
      throw new ForbiddenException('Partner access required. Apply at /partners to unlock the Partner Hub.');
    }

    const staff = isStaff(user);
    const [application, channels, submissions, payouts, partnerOrgs] = await Promise.all([
      this.prisma.partnerApplication.findFirst({
        where: { OR: [{ userId: user.id }, { email: normalizeEmail(user.email) }] },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.partnerChannel.findMany({
        where: staff ? undefined : { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.bridgeSubmission.findMany({
        where: staff ? undefined : { partnerUserId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 60,
      }),
      this.prisma.partnerPayout.findMany({
        where: staff ? undefined : { partnerUserId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 60,
      }),
      this.prisma.organizationMember.findMany({
        where: { userId: user.id },
        select: { organizationId: true },
      }),
    ]);

    const publishedJobIds = submissions
      .map((s) => s.publishedJobId)
      .filter((id): id is string => Boolean(id));

    const orgIds = partnerOrgs.map((o) => o.organizationId);

    // Strictly scoped: ONLY jobs this partner created or bridged.
    const jobs = await this.prisma.job.findMany({
      where: staff
        ? { status: JobStatus.OPEN }
        : {
            OR: [
              { createdById: user.id },
              ...(publishedJobIds.length ? [{ id: { in: publishedJobIds } }] : []),
              ...(orgIds.length ? [{ organizationId: { in: orgIds } }] : []),
            ],
          },
      orderBy: { createdAt: 'desc' },
      take: 40,
      select: {
        id: true,
        title: true,
        location: true,
        status: true,
        publishedAt: true,
        createdAt: true,
        _count: { select: { applications: true } },
      },
    });

    const jobIds = jobs.map((j) => j.id);
    const rawApplications = jobIds.length
      ? await this.prisma.application.findMany({
          where: { jobId: { in: jobIds } },
          orderBy: { createdAt: 'desc' },
          take: 80,
          select: {
            id: true,
            jobId: true,
            name: true,
            location: true,
            source: true,
            stage: true,
            status: true,
            cvFileId: true,
            createdAt: true,
            job: { select: { title: true, location: true } },
          },
        })
      : [];

    // Privacy-safe scoped applicants: coarse status, CV indicator, NO internal notes or unconsented contact info.
    const scopedApplicants = rawApplications.map((a) => ({
      id: a.id,
      jobId: a.jobId,
      jobTitle: a.job.title,
      candidateName: a.name,
      location: a.location ?? 'Nigeria',
      source: a.source,
      status: coarseApplicantStatus(a.stage, a.status),
      hasCv: Boolean(a.cvFileId),
      appliedAt: a.createdAt,
    }));

    const tier = application?.tier ?? PartnerTier.STARTER;
    const sharePct = TIER_SHARE_PCT[tier];

    const holdingMinor = payouts
      .filter((p) => p.status === PartnerPayoutStatus.HOLDING_90D)
      .reduce((acc, p) => acc + p.partnerAmountMinor, 0);
    const eligibleMinor = payouts
      .filter((p) => p.status === PartnerPayoutStatus.ELIGIBLE)
      .reduce((acc, p) => acc + p.partnerAmountMinor, 0);
    const paidMinor = payouts
      .filter((p) => p.status === PartnerPayoutStatus.PAID)
      .reduce((acc, p) => acc + p.partnerAmountMinor, 0);

    return {
      isStaff: staff,
      tier,
      sharePct,
      application,
      stats: {
        connectedChannels: channels.filter((c) => c.isActive).length,
        totalSubmissions: submissions.length,
        publishedJobs: jobs.length,
        pendingReview: submissions.filter((s) => s.status === BridgeSubmissionStatus.PENDING_REVIEW).length,
        rejectedScam: submissions.filter((s) => s.status === BridgeSubmissionStatus.REJECTED_SCAM).length,
        totalApplicants: scopedApplicants.length,
        hiredCount: scopedApplicants.filter((a) => a.status === 'Hired').length,
        holdingMinor,
        eligibleMinor,
        paidMinor,
      },
      channels,
      submissions,
      jobs,
      scopedApplicants,
      payouts,
    };
  }

  // --------------------------------------------------------------------------
  // 3. Multi-Platform Channel Bridges (Telegram, WhatsApp, Any Platform)
  // --------------------------------------------------------------------------

  async createChannel(
    user: AuthUser,
    dto: {
      platform: ChannelBridgePlatform;
      name: string;
      handleOrUrl: string;
      externalChannelId?: string;
    },
  ) {
    if (!isPartnerOrStaff(user)) throw new ForbiddenException('Partner access required.');

    return this.prisma.partnerChannel.create({
      data: {
        userId: user.id,
        platform: dto.platform,
        name: dto.name.trim(),
        handleOrUrl: dto.handleOrUrl.trim(),
        externalChannelId: dto.externalChannelId?.trim() || null,
        webhookSecret: `dlb_${randomBytes(18).toString('hex')}`,
        verifyToken: `dlv_${randomBytes(12).toString('hex')}`,
        autoPublish: false,
        isActive: true,
      },
    });
  }

  async toggleChannel(user: AuthUser, channelId: string, isActive: boolean) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Channel not found.');
    if (!isStaff(user) && channel.userId !== user.id) {
      throw new ForbiddenException('You do not own this channel.');
    }
    return this.prisma.partnerChannel.update({
      where: { id: channelId },
      data: { isActive },
    });
  }

  async deleteChannel(user: AuthUser, channelId: string) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { id: channelId } });
    if (!channel) throw new NotFoundException('Channel not found.');
    if (!isStaff(user) && channel.userId !== user.id) {
      throw new ForbiddenException('You do not own this channel.');
    }
    await this.prisma.partnerChannel.delete({ where: { id: channelId } });
    return { ok: true };
  }

  /** Dry-run parse & safety check without saving, for live studio preview. */
  previewBridgePost(rawText: string, fallbackCompany?: string) {
    return parseAndVerifyBridgePost(rawText, fallbackCompany || 'Verified Partner Employer');
  }

  /** Save a pasted/forwarded post from Telegram, WhatsApp, X, LinkedIn, or any platform. */
  async ingestManualBridgePost(
    user: AuthUser,
    dto: {
      platform: ChannelBridgePlatform;
      channelId?: string;
      rawText: string;
      sourceUrl?: string;
      companyOverride?: string;
      titleOverride?: string;
      locationOverride?: string;
    },
  ) {
    if (!isPartnerOrStaff(user)) throw new ForbiddenException('Partner access required.');

    const channel = dto.channelId
      ? await this.prisma.partnerChannel.findUnique({ where: { id: dto.channelId } })
      : null;
    if (channel && !isStaff(user) && channel.userId !== user.id) {
      throw new ForbiddenException('Selected channel does not belong to you.');
    }

    return this.createSubmissionFromRaw({
      partnerUserId: user.id,
      channelId: channel?.id ?? null,
      platform: dto.platform,
      rawText: dto.rawText,
      sourceUrl: dto.sourceUrl?.trim() || null,
      fallbackCompany: dto.companyOverride?.trim() || channel?.name || 'Verified Partner Employer',
      titleOverride: dto.titleOverride?.trim(),
      locationOverride: dto.locationOverride?.trim(),
    });
  }

  /** Public Telegram Bot webhook receiver (setWebhook -> /api/v1/partners/bridge/webhooks/telegram/:secret). */
  async handleTelegramWebhook(secret: string, payload: Record<string, unknown>) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { webhookSecret: secret } });
    if (!channel || !channel.isActive) {
      throw new NotFoundException('Unknown or inactive Telegram bridge channel.');
    }

    const msg = (payload.channel_post ?? payload.message ?? payload.edited_channel_post) as
      | Record<string, unknown>
      | undefined;
    if (!msg) return { ok: true, ignored: 'No message payload' };

    const rawText = String(msg.text ?? msg.caption ?? '').trim();
    if (rawText.length < 20) return { ok: true, ignored: 'Message too short to be a job listing' };

    const externalMessageId = msg.message_id ? `tg_${String(msg.message_id)}` : undefined;
    const submission = await this.createSubmissionFromRaw({
      partnerUserId: channel.userId,
      channelId: channel.id,
      platform: ChannelBridgePlatform.TELEGRAM,
      rawText,
      externalMessageId,
      fallbackCompany: channel.name,
    });

    return { ok: true, submissionId: submission.id, status: submission.status, safetyScore: submission.safetyScore };
  }

  /** Meta WhatsApp Cloud API verification challenge (GET). */
  async verifyWhatsAppWebhook(secret: string, mode?: string, token?: string, challenge?: string) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { webhookSecret: secret } });
    if (!channel || !channel.isActive) {
      throw new NotFoundException('Unknown WhatsApp bridge channel.');
    }
    if (mode === 'subscribe' && token === channel.verifyToken && challenge) {
      return challenge;
    }
    throw new ForbiddenException('Invalid WhatsApp verify token.');
  }

  /** Meta WhatsApp Cloud API / WhatsApp Business message webhook receiver (POST). */
  async handleWhatsAppWebhook(secret: string, payload: Record<string, unknown>) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { webhookSecret: secret } });
    if (!channel || !channel.isActive) {
      throw new NotFoundException('Unknown or inactive WhatsApp bridge channel.');
    }

    // Support both Meta Cloud API nested structure and flat { text, messageId } payloads.
    const extracted: Array<{ text: string; id?: string }> = [];
    const entries = Array.isArray(payload.entry) ? payload.entry : [];
    for (const entry of entries) {
      const changes = Array.isArray((entry as Record<string, unknown>).changes)
        ? ((entry as Record<string, unknown>).changes as Array<Record<string, unknown>>)
        : [];
      for (const change of changes) {
        const value = change.value as Record<string, unknown> | undefined;
        const messages = Array.isArray(value?.messages) ? (value.messages as Array<Record<string, unknown>>) : [];
        for (const m of messages) {
          const textBody = (m.text as Record<string, unknown> | undefined)?.body;
          if (typeof textBody === 'string' && textBody.trim().length >= 20) {
            extracted.push({ text: textBody.trim(), id: m.id ? `wa_${String(m.id)}` : undefined });
          }
        }
      }
    }

    if (extracted.length === 0 && typeof payload.text === 'string' && payload.text.trim().length >= 20) {
      extracted.push({
        text: payload.text.trim(),
        id: payload.messageId ? `wa_${String(payload.messageId)}` : undefined,
      });
    }

    const created: string[] = [];
    for (const item of extracted) {
      const sub = await this.createSubmissionFromRaw({
        partnerUserId: channel.userId,
        channelId: channel.id,
        platform: ChannelBridgePlatform.WHATSAPP,
        rawText: item.text,
        externalMessageId: item.id,
        fallbackCompany: channel.name,
      });
      created.push(sub.id);
    }

    return { ok: true, ingested: created.length, submissionIds: created };
  }

  /** Universal webhook receiver for Zapier, Make, n8n, Slack, Discord, X, LinkedIn, or custom bots. */
  async handleGenericWebhook(
    secret: string,
    payload: { text?: string; url?: string; externalId?: string; platform?: ChannelBridgePlatform; company?: string },
  ) {
    const channel = await this.prisma.partnerChannel.findUnique({ where: { webhookSecret: secret } });
    if (!channel || !channel.isActive) {
      throw new NotFoundException('Unknown or inactive bridge channel.');
    }

    const rawText = String(payload.text ?? '').trim();
    if (rawText.length < 20) {
      throw new BadRequestException('Post text must be at least 20 characters.');
    }

    const sub = await this.createSubmissionFromRaw({
      partnerUserId: channel.userId,
      channelId: channel.id,
      platform: payload.platform ?? channel.platform,
      rawText,
      sourceUrl: payload.url?.trim() || null,
      externalMessageId: payload.externalId?.trim() || undefined,
      fallbackCompany: payload.company?.trim() || channel.name,
    });

    return { ok: true, submissionId: sub.id, status: sub.status, safetyScore: sub.safetyScore };
  }

  private async createSubmissionFromRaw(input: {
    partnerUserId: string;
    channelId: string | null;
    platform: ChannelBridgePlatform;
    rawText: string;
    sourceUrl?: string | null;
    externalMessageId?: string;
    fallbackCompany: string;
    titleOverride?: string;
    locationOverride?: string;
  }) {
    if (input.channelId && input.externalMessageId) {
      const dup = await this.prisma.bridgeSubmission.findFirst({
        where: { channelId: input.channelId, externalMessageId: input.externalMessageId },
      });
      if (dup) return dup;
    }

    const parsed = parseAndVerifyBridgePost(input.rawText, input.fallbackCompany);
    const status = parsed.isScamRejected
      ? BridgeSubmissionStatus.REJECTED_SCAM
      : BridgeSubmissionStatus.PENDING_REVIEW;

    const submission = await this.prisma.bridgeSubmission.create({
      data: {
        partnerUserId: input.partnerUserId,
        channelId: input.channelId,
        platform: input.platform,
        rawText: input.rawText.slice(0, 8000),
        sourceUrl: input.sourceUrl ?? null,
        externalMessageId: input.externalMessageId ?? null,
        parsedTitle: input.titleOverride || parsed.title,
        parsedCompany: parsed.company,
        parsedLocation: input.locationOverride || parsed.location,
        parsedSalary: parsed.salary,
        parsedEmploymentType: parsed.employmentType,
        parsedWorkArrangement: parsed.workArrangement,
        parsedDescription: parsed.description,
        parsedMustHaves: parsed.mustHaves,
        safetyScore: parsed.safetyScore,
        safetyFlags: parsed.safetyFlags,
        status,
      },
    });

    if (input.channelId) {
      await this.prisma.partnerChannel.update({
        where: { id: input.channelId },
        data: {
          lastSyncedAt: new Date(),
          totalImported: { increment: 1 },
        },
      });
    }

    return submission;
  }

  // --------------------------------------------------------------------------
  // 4. Staff Moderation & Direct Publish to Dealo Job Board / ATS / Job Agent
  // --------------------------------------------------------------------------

  async reviewSubmission(
    user: AuthUser,
    submissionId: string,
    dto: {
      decision: 'PUBLISH' | 'REJECT_SCAM' | 'REJECT_INCOMPLETE';
      reviewNote?: string;
      title?: string;
      location?: string;
    },
  ) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');

    const sub = await this.prisma.bridgeSubmission.findUnique({ where: { id: submissionId } });
    if (!sub) throw new NotFoundException('Bridge submission not found.');

    if (dto.decision !== 'PUBLISH') {
      return this.prisma.bridgeSubmission.update({
        where: { id: submissionId },
        data: {
          status:
            dto.decision === 'REJECT_SCAM'
              ? BridgeSubmissionStatus.REJECTED_SCAM
              : BridgeSubmissionStatus.REJECTED_INCOMPLETE,
          reviewNote: dto.reviewNote?.trim() || null,
          reviewedById: user.id,
          reviewedAt: new Date(),
        },
      });
    }

    // Ensure partner has an ATS Organization workspace so the published Job routes cleanly into Dealo ATS.
    let orgMember = await this.prisma.organizationMember.findFirst({
      where: { userId: sub.partnerUserId },
      select: { organizationId: true },
    });

    let organizationId = orgMember?.organizationId;
    if (!organizationId) {
      const partnerUser = await this.prisma.user.findUnique({ where: { id: sub.partnerUserId } });
      const orgName = sub.parsedCompany || `${partnerUser?.firstName ?? 'Dealo'} Partner Network`;
      const org = await this.prisma.organization.create({
        data: {
          name: orgName,
          slug: slugify(orgName),
        },
      });
      await this.prisma.organizationMember.create({
        data: {
          organizationId: org.id,
          userId: sub.partnerUserId,
          role: 'OWNER',
        },
      });
      organizationId = org.id;
    }

    const title = dto.title?.trim() || sub.parsedTitle;
    const location = dto.location?.trim() || sub.parsedLocation;

    const job = await this.prisma.job.create({
      data: {
        organizationId,
        title,
        slug: slugify(title),
        roleFamily: RoleFamily.OFFICE_PROFESSIONAL,
        location,
        workArrangement: sub.parsedWorkArrangement,
        employmentType: sub.parsedEmploymentType,
        description: sub.parsedDescription,
        mustHaves: sub.parsedMustHaves,
        stages: ['Applied', 'Shortlisted', 'Interviewing', 'Offer', 'Hired'],
        status: JobStatus.OPEN,
        createdById: sub.partnerUserId,
        publishedAt: new Date(),
        externalRef: `bridge:${sub.platform.toLowerCase()}:${sub.id}`,
      },
    });

    const updated = await this.prisma.bridgeSubmission.update({
      where: { id: submissionId },
      data: {
        status: BridgeSubmissionStatus.PUBLISHED,
        publishedJobId: job.id,
        parsedTitle: title,
        parsedLocation: location,
        reviewNote: dto.reviewNote?.trim() || 'Verified & published to Dealo Job Board + Job Agent.',
        reviewedById: user.id,
        reviewedAt: new Date(),
      },
    });

    return { submission: updated, job };
  }

  // --------------------------------------------------------------------------
  // 5. Partner Payouts (Fair Split + 90-Day Replacement Hold)
  // --------------------------------------------------------------------------

  async recordPayout(
    user: AuthUser,
    dto: {
      partnerUserId: string;
      jobId?: string;
      applicationId?: string;
      candidateName: string;
      roleTitle: string;
      employerFeeMinor: number;
      tierOverride?: PartnerTier;
      notes?: string;
    },
  ) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');

    const app = await this.prisma.partnerApplication.findFirst({
      where: { userId: dto.partnerUserId, status: PartnerApplicationStatus.APPROVED },
      orderBy: { createdAt: 'desc' },
    });
    const tier = dto.tierOverride ?? app?.tier ?? PartnerTier.STARTER;
    const partnerSharePct = TIER_SHARE_PCT[tier];
    const partnerAmountMinor = Math.round((dto.employerFeeMinor * partnerSharePct) / 100);

    const hiredAt = new Date();
    const holdEndsAt = new Date(hiredAt.getTime() + 90 * 24 * 60 * 60 * 1000);

    return this.prisma.partnerPayout.create({
      data: {
        partnerUserId: dto.partnerUserId,
        jobId: dto.jobId ?? null,
        applicationId: dto.applicationId ?? null,
        candidateName: dto.candidateName.trim(),
        roleTitle: dto.roleTitle.trim(),
        employerFeeMinor: dto.employerFeeMinor,
        partnerSharePct,
        partnerAmountMinor,
        currency: 'NGN',
        status: PartnerPayoutStatus.HOLDING_90D,
        hiredAt,
        holdEndsAt,
        notes: dto.notes?.trim() || null,
      },
    });
  }

  async updatePayoutStatus(
    user: AuthUser,
    payoutId: string,
    dto: { status: PartnerPayoutStatus; paymentRef?: string; notes?: string },
  ) {
    if (!isStaff(user)) throw new ForbiddenException('Staff access required.');
    return this.prisma.partnerPayout.update({
      where: { id: payoutId },
      data: {
        status: dto.status,
        paymentRef: dto.paymentRef?.trim() || undefined,
        notes: dto.notes?.trim() || undefined,
        paidAt: dto.status === PartnerPayoutStatus.PAID ? new Date() : undefined,
      },
    });
  }
}
