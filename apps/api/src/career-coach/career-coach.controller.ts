import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  mockInterviewAnswerSchema,
  mockInterviewStartSchema,
  offerNegotiateSchema,
  type MockInterviewAnswerInput,
  type MockInterviewStartInput,
  type OfferNegotiateInput,
} from '@dealo/shared';
import { Throttle } from '@nestjs/throttler';

import type { AuthUser } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { CareerCoachService } from './career-coach.service';

@ApiTags('career-coach')
@ApiCookieAuth()
@Controller('career')
@UseGuards(JwtAuthGuard)
@Throttle({ default: { limit: 20, ttl: 60_000 } })
export class CareerCoachController {
  constructor(private readonly coach: CareerCoachService) {}

  @Post('mock-interview/start')
  @HttpCode(200)
  @ApiOperation({ summary: 'Start a role-tailored mock interview session' })
  start(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(mockInterviewStartSchema)) body: MockInterviewStartInput) {
    return this.coach.startMockInterview(body, user);
  }

  @Post('mock-interview/answer')
  @HttpCode(200)
  @ApiOperation({ summary: 'Submit an answer and get coaching feedback' })
  answer(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(mockInterviewAnswerSchema)) body: MockInterviewAnswerInput) {
    return this.coach.answerMockInterview(body, user);
  }

  @Post('negotiate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Generate a confident counteroffer pack for a job offer' })
  negotiate(@CurrentUser() user: AuthUser, @Body(new ZodValidationPipe(offerNegotiateSchema)) body: OfferNegotiateInput) {
    return this.coach.negotiateOffer(body, user);
  }
}
