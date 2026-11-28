import { Injectable, NotFoundException } from '@nestjs/common';
import {
  type MockInterviewAnswerInput,
  type MockInterviewStartInput,
  type OfferNegotiateInput,
} from '@dealo/shared';
import { createHash, randomUUID } from 'crypto';
import { z } from 'zod';

import type { AuthUser } from '../auth/auth.types';
import { GeminiClient } from '../ai/gemini.client';

const questionSchema = z.object({
  id: z.string(),
  prompt: z.string().min(8).max(500),
  tip: z.string().max(240).optional(),
});

const startOutSchema = z.object({
  opener: z.string().max(400),
  questions: z.array(questionSchema).min(3).max(6),
});

const feedbackSchema = z.object({
  score: z.number().min(1).max(10),
  strengths: z.array(z.string().max(200)).max(4),
  improvements: z.array(z.string().max(200)).max(4),
  modelAnswer: z.string().max(1200),
  nextPrompt: z.string().max(500).nullable(),
  done: z.boolean(),
});

const counterSchema = z.object({
  summary: z.string().max(500),
  targetRange: z.object({
    low: z.number(),
    mid: z.number(),
    high: z.number(),
    currency: z.string(),
    period: z.string(),
  }),
  counterOffer: z.number(),
  talkingPoints: z.array(z.string().max(240)).min(2).max(6),
  emailDraft: z.string().max(2000),
  risks: z.array(z.string().max(200)).max(4),
});

type Session = {
  id: string;
  userId: string;
  role: string;
  industry?: string;
  level: string;
  questions: z.infer<typeof questionSchema>[];
  index: number;
  createdAt: number;
};

@Injectable()
export class CareerCoachService {
  private readonly sessions = new Map<string, Session>();

  constructor(private readonly gemini: GeminiClient) {}

  async startMockInterview(input: MockInterviewStartInput, user: AuthUser) {
    const industry = input.industry || 'general';
    let payload: z.infer<typeof startOutSchema>;
    if (this.gemini.isConfigured) {
      payload = await this.gemini.json(
        'You are a sharp but kind Nigerian interview coach. Return JSON only.',
        `Create a mock interview for role="${input.role}", industry="${industry}", level="${input.level}".${input.focus ? ` Focus: ${input.focus}.` : ''}
Return {"opener": string, "questions":[{"id":"q1","prompt":"...","tip":"..."}] } with 4 behavioural + technical questions tailored to the role. Keep prompts concrete.`,
        startOutSchema,
      );
    } else {
      payload = {
        opener: `Let's practice a ${input.level} interview for ${input.role}. Answer out loud in your head, then type a short version.`,
        questions: [
          { id: 'q1', prompt: `Walk me through a recent project that proves you can succeed as a ${input.role}.`, tip: 'Situation → action → result.' },
          { id: 'q2', prompt: `What would your first 90 days look like in this ${input.role} role?`, tip: 'Show learning plan + early wins.' },
          { id: 'q3', prompt: `Tell me about a hard trade-off you made at work or school.`, tip: 'Name the options and why you chose.' },
          { id: 'q4', prompt: `Why this industry (${industry}) — and why now?`, tip: 'Be specific, not generic passion.' },
        ],
      };
    }

    const id = randomUUID();
    this.sessions.set(id, {
      id,
      userId: user.id,
      role: input.role,
      industry: input.industry,
      level: input.level,
      questions: payload.questions,
      index: 0,
      createdAt: Date.now(),
    });
    this.prune();

    return {
      sessionId: id,
      opener: payload.opener,
      total: payload.questions.length,
      question: payload.questions[0],
    };
  }

  async answerMockInterview(input: MockInterviewAnswerInput, user: AuthUser) {
    const session = this.sessions.get(input.sessionId);
    if (!session || session.userId !== user.id) throw new NotFoundException('Interview session expired — start again');
    const current = session.questions[session.index];
    if (!current) throw new NotFoundException('Interview already finished');

    let feedback: z.infer<typeof feedbackSchema>;
    if (this.gemini.isConfigured) {
      feedback = await this.gemini.json(
        'You coach interview answers. Be direct, fair, and practical for Nigerian hiring. JSON only.',
        `Role: ${session.role}. Level: ${session.level}. Question: ${current.prompt}.
Candidate answer: """${input.answer}"""
Return {"score":1-10,"strengths":[],"improvements":[],"modelAnswer":"...","nextPrompt": string|null,"done": boolean}.
If more questions remain, set done=false and nextPrompt to a short bridge into the next topic; else done=true and nextPrompt=null.`,
        feedbackSchema,
      );
    } else {
      const words = input.answer.trim().split(/\s+/).length;
      feedback = {
        score: Math.min(9, Math.max(4, Math.round(words / 25) + 4)),
        strengths: words > 40 ? ['You gave enough detail to be evaluated'] : ['Clear and concise'],
        improvements: words < 40 ? ['Add a concrete example with numbers or a named outcome'] : ['Tighten the ending with the result'],
        modelAnswer: `As a ${session.role}, I would… (name the situation), I did… (action), which led to… (result).`,
        nextPrompt: session.index + 1 < session.questions.length ? 'Good — next question.' : null,
        done: session.index + 1 >= session.questions.length,
      };
    }

    session.index += 1;
    const next = session.questions[session.index] ?? null;
    if (!next) this.sessions.delete(session.id);

    return {
      sessionId: session.id,
      feedback,
      question: next,
      progress: { answered: session.index, total: session.questions.length },
    };
  }

  async negotiateOffer(input: OfferNegotiateInput, _user: AuthUser) {
    if (this.gemini.isConfigured) {
      return this.gemini.json(
        'You are a compensation coach for Nigerian job seekers. Never invent fake market data; reason from the offer and leverage. JSON only.',
        `Offer: ${input.baseOffer} ${input.currency} per ${input.period} for ${input.role}${input.company ? ` at ${input.company}` : ''}${input.location ? ` in ${input.location}` : ''}.
Benefits: ${input.benefits || 'not listed'}.
Candidate ask: ${input.yourAsk ?? 'not set'}. Leverage: ${input.leverage || 'not listed'}. Experience years: ${input.experienceYears ?? 'unknown'}.
Return {"summary","targetRange":{"low","mid","high","currency","period"},"counterOffer","talkingPoints":[],"emailDraft","risks":[]}.
counterOffer should be a realistic number above the offer when leverage exists, else near the mid of a modest range.`,
        counterSchema,
      );
    }

    const bump = input.yourAsk && input.yourAsk > input.baseOffer ? input.yourAsk : Math.round(input.baseOffer * 1.12);
    const low = Math.round(input.baseOffer * 1.05);
    const mid = Math.round(input.baseOffer * 1.12);
    const high = Math.round(input.baseOffer * 1.2);
    return {
      summary: `A calm counter around ${bump.toLocaleString()} ${input.currency}/${input.period} keeps you ambitious without sounding inflexible.`,
      targetRange: { low, mid, high, currency: input.currency, period: input.period },
      counterOffer: bump,
      talkingPoints: [
        'Anchor on the value you bring in the first 90 days, not only years of experience.',
        'Ask what flexibility exists on base vs. allowances before you concede.',
        'If they cannot move base, negotiate signing support, review date, or remote days.',
      ],
      emailDraft: `Dear Hiring Team,\n\nThank you for the ${input.role} offer${input.company ? ` at ${input.company}` : ''}. I'm excited about the role. Based on the scope we discussed, I'd like to explore a base of ${bump.toLocaleString()} ${input.currency} per ${input.period}. I'm flexible on structure if we can close soon.\n\nWarm regards`,
      risks: ['Pushing far above mid without competing offers can stall the process.'],
      provider: 'rules' as const,
      fingerprint: createHash('sha1').update(JSON.stringify(input)).digest('hex').slice(0, 10),
    };
  }

  private prune() {
    const cutoff = Date.now() - 2 * 3_600_000;
    for (const [id, session] of this.sessions) {
      if (session.createdAt < cutoff) this.sessions.delete(id);
    }
  }
}
