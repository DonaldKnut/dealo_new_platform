import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import {
  ChannelBridgePlatform,
  PartnerApplicationStatus,
  PartnerPayoutStatus,
  PartnerTier,
  UserRole,
} from '@prisma/client';
import { z } from 'zod';

import type { AuthUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { Public } from '../common/public.decorator';
import { Roles } from '../common/roles.decorator';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { PartnersService } from './partners.service';

const applySchema = z.object({
  fullName: z.string().min(2).max(120),
  businessName: z.string().max(120).optional(),
  email: z.string().email().max(160),
  phone: z.string().min(7).max(32),
  platform: z.nativeEnum(ChannelBridgePlatform),
  channelName: z.string().min(2).max(120),
  channelUrl: z.string().min(4).max(400),
  audienceSize: z.string().max(60).optional(),
  samplePostUrls: z.array(z.string().max(400)).max(10).default([]),
  idType: z.enum(['NIN', 'CAC', 'DRIVERS_LICENSE', 'PASSPORT']).default('NIN'),
  idNumber: z.string().min(4).max(80),
  bankName: z.string().max(100).optional(),
  accountNumber: z.string().max(20).optional(),
  accountName: z.string().max(120).optional(),
  agreedToTerms: z.boolean(),
});

const reviewAppSchema = z.object({
  status: z.nativeEnum(PartnerApplicationStatus),
  tier: z.nativeEnum(PartnerTier).optional(),
  reviewNotes: z.string().max(500).optional(),
});

const createChannelSchema = z.object({
  platform: z.nativeEnum(ChannelBridgePlatform),
  name: z.string().min(2).max(120),
  handleOrUrl: z.string().min(2).max(400),
  externalChannelId: z.string().max(120).optional(),
});

const previewBridgeSchema = z.object({
  rawText: z.string().min(15).max(8000),
  fallbackCompany: z.string().max(120).optional(),
});

const ingestBridgeSchema = z.object({
  platform: z.nativeEnum(ChannelBridgePlatform),
  channelId: z.string().optional(),
  rawText: z.string().min(20).max(8000),
  sourceUrl: z.string().max(500).optional(),
  companyOverride: z.string().max(120).optional(),
  titleOverride: z.string().max(120).optional(),
  locationOverride: z.string().max(120).optional(),
});

const reviewSubmissionSchema = z.object({
  decision: z.enum(['PUBLISH', 'REJECT_SCAM', 'REJECT_INCOMPLETE']),
  reviewNote: z.string().max(500).optional(),
  title: z.string().max(120).optional(),
  location: z.string().max(120).optional(),
});

const recordPayoutSchema = z.object({
  partnerUserId: z.string().min(12),
  jobId: z.string().optional(),
  applicationId: z.string().optional(),
  candidateName: z.string().min(2).max(120),
  roleTitle: z.string().min(2).max(120),
  employerFeeMinor: z.number().int().positive(),
  tierOverride: z.nativeEnum(PartnerTier).optional(),
  notes: z.string().max(500).optional(),
});

const updatePayoutSchema = z.object({
  status: z.nativeEnum(PartnerPayoutStatus),
  paymentRef: z.string().max(120).optional(),
  notes: z.string().max(500).optional(),
});

@ApiTags('partners')
@Controller('partners')
@UseGuards(JwtAuthGuard)
@ApiCookieAuth()
export class PartnersController {
  constructor(private readonly partners: PartnersService) {}

  /** Public partner verification & onboarding application form. */
  @Public()
  @Post('apply')
  apply(
    @Body(new ZodValidationPipe(applySchema)) dto: z.infer<typeof applySchema>,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.partners.submitApplication(dto, user);
  }

  /** Logged-in user's partner application status. */
  @Get('me/application')
  myApplication(@CurrentUser() user: AuthUser) {
    return this.partners.getMyApplication(user);
  }

  /** Dedicated Partner Hub dashboard payload (channels, submissions, scoped applicants, payouts). */
  @Get('dashboard')
  dashboard(@CurrentUser() user: AuthUser) {
    return this.partners.getPartnerDashboard(user);
  }

  /** Staff: list all partner onboarding applications. */
  @Get('applications')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.RECRUITER, UserRole.OPERATIONS)
  listApplications(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: PartnerApplicationStatus,
  ) {
    return this.partners.listApplications(user, status);
  }

  /** Staff: approve / reject partner application (auto-grants JOB_PARTNER on approval). */
  @Patch('applications/:id/review')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.RECRUITER, UserRole.OPERATIONS)
  reviewApplication(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(reviewAppSchema)) dto: z.infer<typeof reviewAppSchema>,
  ) {
    return this.partners.reviewApplication(user, id, dto);
  }

  /** Staff: trigger pay-per-lookup NIN / CAC verification for one specific partner application. */
  @Post('applications/:id/verify-kyc')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.RECRUITER, UserRole.OPERATIONS)
  verifyApplicationKyc(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.partners.verifyApplicationKyc(user, id);
  }

  /** Connect a Telegram, WhatsApp, X, LinkedIn, Facebook, or Custom channel bridge. */
  @Post('channels')
  createChannel(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createChannelSchema)) dto: z.infer<typeof createChannelSchema>,
  ) {
    return this.partners.createChannel(user, dto);
  }

  @Patch('channels/:id')
  toggleChannel(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(z.object({ isActive: z.boolean() }))) dto: { isActive: boolean },
  ) {
    return this.partners.toggleChannel(user, id, dto.isActive);
  }

  @Delete('channels/:id')
  deleteChannel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.partners.deleteChannel(user, id);
  }

  /** Live parse & anti-scam safety preview for pasted Telegram / WhatsApp / social job posts. */
  @Post('bridge/preview')
  previewBridge(@Body(new ZodValidationPipe(previewBridgeSchema)) dto: z.infer<typeof previewBridgeSchema>) {
    return this.partners.previewBridgePost(dto.rawText, dto.fallbackCompany);
  }

  /** Submit a pasted or forwarded job post into the verified bridge queue. */
  @Post('bridge/ingest')
  ingestBridge(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(ingestBridgeSchema)) dto: z.infer<typeof ingestBridgeSchema>,
  ) {
    return this.partners.ingestManualBridgePost(user, dto);
  }

  /** Staff: approve & publish bridged submission to Dealo Job Board + ATS, or reject. */
  @Patch('bridge/submissions/:id/review')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.RECRUITER, UserRole.OPERATIONS)
  reviewSubmission(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(reviewSubmissionSchema)) dto: z.infer<typeof reviewSubmissionSchema>,
  ) {
    return this.partners.reviewSubmission(user, id, dto);
  }

  /** Staff: record a confirmed placement payout (enters 90-day replacement hold). */
  @Post('payouts')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE, UserRole.OPERATIONS)
  recordPayout(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(recordPayoutSchema)) dto: z.infer<typeof recordPayoutSchema>,
  ) {
    return this.partners.recordPayout(user, dto);
  }

  /** Staff: mark payout eligible, paid, or cancelled due to replacement. */
  @Patch('payouts/:id')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.FINANCE, UserRole.OPERATIONS)
  updatePayout(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(updatePayoutSchema)) dto: z.infer<typeof updatePayoutSchema>,
  ) {
    return this.partners.updatePayoutStatus(user, id, dto);
  }

  // --------------------------------------------------------------------------
  // Public Platform Webhooks (Telegram Bot, WhatsApp Cloud API, Generic Bridge)
  // --------------------------------------------------------------------------

  @Public()
  @Post('bridge/webhooks/telegram/:secret')
  telegramWebhook(@Param('secret') secret: string, @Body() payload: Record<string, unknown>) {
    return this.partners.handleTelegramWebhook(secret, payload);
  }

  @Public()
  @Get('bridge/webhooks/whatsapp/:secret')
  whatsappVerify(
    @Param('secret') secret: string,
    @Query('hub.mode') mode?: string,
    @Query('hub.verify_token') token?: string,
    @Query('hub.challenge') challenge?: string,
  ) {
    return this.partners.verifyWhatsAppWebhook(secret, mode, token, challenge);
  }

  @Public()
  @Post('bridge/webhooks/whatsapp/:secret')
  whatsappWebhook(@Param('secret') secret: string, @Body() payload: Record<string, unknown>) {
    return this.partners.handleWhatsAppWebhook(secret, payload);
  }

  @Public()
  @Post('bridge/webhooks/generic/:secret')
  genericWebhook(
    @Param('secret') secret: string,
    @Body()
    payload: {
      text?: string;
      url?: string;
      externalId?: string;
      platform?: ChannelBridgePlatform;
      company?: string;
    },
  ) {
    return this.partners.handleGenericWebhook(secret, payload);
  }
}
