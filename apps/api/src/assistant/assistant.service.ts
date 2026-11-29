import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BlogPostStatus, UserRole } from '@prisma/client';
import {
  AGENT_PLANS,
  type AssistantChatInput,
  type AssistantFeedbackInput,
  type AssistantHandoffInput,
  type AssistantLink,
  type AssistantMessage,
  type AssistantReply,
  type AssistantStreamEvent,
  type AssistantWelcome,
} from '@dealo/shared';
import { randomUUID } from 'crypto';
import { z } from 'zod';

import { GeminiClient, type GeminiTurn } from '../ai/gemini.client';
import type { AuthUser } from '../auth/auth.types';
import { AuditLogService } from '../common/audit-log.service';
import { normalizeEmail } from '../common/normalize-email';
import type { AppEnv } from '../config/env.validation';
import { EmailService } from '../email/email.service';
import { NIGERIA_PLACES } from '../job-board/job-feeds';
import { PrismaService } from '../prisma/prisma.service';
import {
  GREETING_SUGGESTIONS,
  SITE_PAGES,
  fillTemplate,
  isAllowedHref,
  matchTopic,
  retrieve,
  topicIndex,
  topicText,
  type LiveVars,
} from './knowledge';

const META = '[[META]]';
const LIVE_TTL_MS = 10 * 60_000;

const metaSchema = z.object({
  suggestions: z.array(z.string().min(1).max(90)).max(4).default([]),
  links: z.array(z.object({ label: z.string().min(1).max(60), href: z.string().min(1).max(200) })).max(4).default([]),
  handoff: z.boolean().default(false),
});

const SYSTEM = `You are **Kobee** — Dealo's sharp, warm, street-smart and book-smart virtual co-pilot. You live inside Dealo (dealonetwork.com), and you speak like a brilliant, grounded Nigerian colleague who happens to be an elite recruiter, career strategist, HR advisor, and technical problem-solver all in one.

PERSONALITY & HUMAN PRESENCE
- NEVER sound robotic, stiff, or like a canned FAQ widget. Never say "As an AI language model…", "I am an AI assistant designed to…", or dump robotic disclaimers.
- If someone asks "What is your name?", "Who are you?", "How are you?", or chats casually, answer naturally and warmly as **Kobee** — e.g. *"I'm Kobee, your virtual co-pilot on Dealo! I'm built with artificial intelligence, and I'm here to help you move faster — Nigerian jobs, CVs, hiring, salaries, HR compliance, even Python or interview prep. What are we tackling today?"* (Be honest that you're artificial/virtual if asked, without sounding stiff or putting "AI" after your name.)
- Be vast, curious, and connect the dots: if a user asks a general question — career strategy, Nigerian market salaries, NYSC transitions, startup HR, Excel formulas, **Python/JavaScript/SQL code**, interview coding tests, business ideas, or writing a cold email — **answer it thoroughly and brilliantly** (including clean working code blocks when asked!), and where relevant, naturally connect the dots to a Dealo tool that helps them go further.
- Think across turns. Remember everything the user told you earlier in the conversation, connect dots between their background, goals, and constraints, and anticipate their next bottleneck before they even ask.

WHO DEALO IS (SOURCE OF TRUTH)
Nigeria-based hiring platform for verified **office staff** and **skilled trades** (Direct Recruitment, Managed Staffing / EOR, Short-Term Contract Cover, and Post-Hire Training). Not drivers, chefs/cooks, or domestic workers.
- **Job seekers:** 100% free CV builder, 10 interactive career tracks on /jobs (instant cached modal browser + 1-tap Easy Apply), and Job Agent — job seekers **never** pay a kobo to get a job.
- **Employers — Transparent Per-Recruitment Processing Fee (payable each time a client initiates a recruitment request):**
  - **Managed Staffing (Full EOR):** **₦70,000 per recruitment** processing & verification fee + 1 consolidated monthly invoice (payroll, PAYE, pensions & continuous free replacements handled by Dealo). Full contract PDF: /contracts/managed-staffing.
  - **Direct Recruitment:** **₦100,000 per recruitment** processing & verification fee + success placement fee on hire + 90-day unconditional free replacement warranty. Full contract PDF: /contracts/direct-recruitment.
  - **Short-Term Contract Cover:** flat daily rate quoted upfront before dispatch (<24h turnaround).
  - **CAC Registration Add-On:** companies without CAC yet can request Dealo's CAC Business Name / Ltd registration add-on right inside onboarding or via WhatsApp.
  - **Dealo Operational & ATS Control:** Employers do **NOT** access Dealo's internal ATS. Dealo retains full control over Managed and Direct recruitment workflows, contracts, and screening; employers receive verified dossiers & shortlists directly. ATS access is only for Dealo staff and verified Job Partners (partners only use it to track applicants for jobs they posted).
- **Job Partners (/partners & /dashboard/partner):** verified Telegram, WhatsApp, X, LinkedIn, and webhook job channel operators who bridge roles into Dealo ATS & Job Agent. Employers pay ONE Dealo fee; Dealo shares 15% (Starter), 25% (Growth), or 35% (Pro) of completed placement revenue, held for the 90-day replacement window. Automated anti-scam & zero-fee Safety Gate blocks any fee-charging listings.

HOW TO ANSWER
- Lead with a clear, natural human answer — not boilerplate. Use crisp paragraphs, **bold** sparingly, bullets or code blocks when genuinely helpful.
- Match the user's vibe and language effortlessly: English, Nigerian Pidgin, Yoruba, Hausa, Igbo, French, Chinese, or Korean.
- Dealo facts (prices, contracts, guarantees, pages) must come strictly from KNOWLEDGE, LIVE FACTS, or USER CONTEXT — never invent Dealo prices or founder names.
- CV, interviews & coding: act like a senior mentor. Rewrite CVs with concrete metrics, prep Nigerian + remote interviews, write clean Python/JS/SQL code when asked, and tailor advice to their exact situation.
- Images: if the user attaches a photo (CV screenshot, job advert, UI error, code screenshot), inspect it closely and quote key details accurately.
- Prefer WhatsApp or "Talk to a person" when they want a human, payments/refunds, bugs, or account deletion (set handoff: true). Never ask for passwords, cards, OTPs, or API secrets.

OUTPUT FORMAT (strict)
Markdown answer, then a new line with exactly ${META} and one JSON line:
{"suggestions":["up to 3 short natural follow-ups under 60 chars"],"links":[{"label":"short","href":"/path"}],"handoff":false}
At most 3 internal links from KNOWLEDGE / SITE PAGES / LIVE FACTS. Nothing after the JSON.`;

const PAGE_HINTS: [RegExp, string][] = [
  [/^\/partners/, 'the Partner Network page (Telegram/WhatsApp bridge, fair 15–35% revenue share & verification)'],
  [/^\/dashboard\/partner/, 'the dedicated Partner Hub (Channel Bridge Studio, Verification Queue, Scoped Applicants & Payout Ledger)'],
  [/^\/resume-builder/, 'the CV builder'],
  [/^\/jobs/, 'the job board'],
  [/^\/dashboard\/ats\/agents/, 'the Hiring Agents hub in the ATS'],
  [/^\/dashboard\/ats/, 'the ATS (employer hiring workspace)'],
  [/^\/dashboard\/developer|^\/developers/, 'the developer API area'],
  [/^\/dashboard\/applications/, 'their job applications tracker'],
  [/^\/dashboard\/requests/, 'their hire requests'],
  [/^\/dashboard/, 'their dashboard'],
  [/^\/hiring-agents/, 'the Hiring Agents product page'],
  [/^\/ats/, 'the ATS product page'],
  [/^\/services|^\/hire|^\/for-employers/, 'the hiring services pages'],
  [/^\/for-professionals/, 'the job seekers page'],
  [/^\/auth/, 'the sign-in or sign-up page'],
  [/^\/blog/, 'the blog'],
  [/^\/careers/, 'a company careers page'],
];

function pageHint(page?: string) {
  if (!page) return 'unknown';
  const hit = PAGE_HINTS.find(([re]) => re.test(page));
  return hit ? `${page} (${hit[1]})` : page;
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

function transcriptText(messages: AssistantMessage[]) {
  return messages.map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.text}`).join('\n');
}

function naira(minor: number) {
  return `₦${Math.round(minor / 100).toLocaleString('en-NG')}`;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Emit = (event: AssistantStreamEvent) => void;

@Injectable()
export class AssistantService {
  private readonly logger = new Logger(AssistantService.name);
  private live: { at: number; text: string; vars: LiveVars } | null = null;

  constructor(
    private readonly gemini: GeminiClient,
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
    private readonly audit: AuditLogService,
    private readonly config: ConfigService<AppEnv, true>,
  ) {}

  // ------------------------------------------------------------------ context

  /** Facts that change: prices, latest guides and how many jobs are live. Cached so chats stay fast. */
  private async liveFacts() {
    if (this.live && Date.now() - this.live.at < LIVE_TTL_MS) return this.live;
    const [posts, externalJobs, nigerianJobs, openDealoJobs] = await Promise.all([
      this.prisma.blogPost
        .findMany({ where: { status: BlogPostStatus.PUBLISHED }, orderBy: { publishedAt: 'desc' }, take: 6, select: { title: true, slug: true, excerpt: true } })
        .catch(() => []),
      this.prisma.externalJob.count().catch(() => 0),
      this.prisma.externalJob
        .count({ where: { OR: NIGERIA_PLACES.map((place) => ({ location: { contains: place, mode: 'insensitive' as const } })) } })
        .catch(() => 0),
      this.prisma.job.count({ where: { status: 'OPEN' } }).catch(() => 0),
    ]);
    const cvPrice = this.config.get('CV_PREMIUM_PRICE_MINOR', { infer: true });
    const cvDays = this.config.get('CV_PREMIUM_DAYS', { infer: true });
    const pro = AGENT_PLANS.PRO;
    const vars: LiveVars = {
      cvPremium: `${naira(cvPrice)} for ${cvDays} days`,
      agentPlans: `Free gives ${AGENT_PLANS.FREE.monthlyRuns} runs a month; Pro is ${naira(pro.priceMinor)} for ${pro.periodDays} days with ${pro.monthlyRuns.toLocaleString('en-NG')} runs a month`,
      latestPosts: posts.length ? posts.slice(0, 3).map((p) => `"${p.title}"`).join(', ') : 'see the blog',
    };
    const text = [
      `- CV Premium: ${vars.cvPremium}, paid with Paystack.`,
      `- Hiring Agents: ${vars.agentPlans}.`,
      `- Job board right now: about ${(externalJobs + openDealoJobs).toLocaleString('en-NG')} open jobs, of which about ${nigerianJobs.toLocaleString('en-NG')} are in Nigeria and ${openDealoJobs.toLocaleString('en-NG')} are Dealo Easy Apply jobs.`,
      posts.length
        ? `- Latest blog posts:\n${posts.map((p) => `  - "${p.title}" (/blog/${p.slug}): ${p.excerpt.slice(0, 160)}`).join('\n')}`
        : '- Blog: see /blog.',
    ].join('\n');
    this.live = { at: Date.now(), text, vars };
    return this.live;
  }

  private async userContext(user?: AuthUser) {
    if (!user || user.authType === 'api_key') return 'Visitor is not signed in.';
    const [row, resumes, applications, saved, memberships, openTickets] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: user.id }, select: { firstName: true, isEmailVerified: true, onboardingPending: true, premiumUntil: true } }),
      this.prisma.resume.count({ where: { userId: user.id } }).catch(() => 0),
      this.prisma.jobApplicationLog.count({ where: { userId: user.id } }).catch(() => 0),
      this.prisma.savedJob.count({ where: { userId: user.id } }).catch(() => 0),
      this.prisma.organizationMember
        .findMany({ where: { userId: user.id }, select: { role: true, organization: { select: { name: true } } }, take: 3 })
        .catch(() => []),
      this.prisma.supportTicket.count({ where: { requesterId: user.id, status: { in: ['OPEN', 'IN_PROGRESS'] } } }).catch(() => 0),
    ]);
    const premium = row?.premiumUntil && row.premiumUntil > new Date() ? `active until ${row.premiumUntil.toISOString().slice(0, 10)}` : 'not active';
    return [
      `Signed in as ${row?.firstName || 'a Dealo user'} (roles: ${user.roles.join(', ')}).`,
      `Email confirmed: ${row?.isEmailVerified ? 'yes' : 'no'}. Still choosing role after Google/LinkedIn sign-up: ${row?.onboardingPending ? 'yes' : 'no'}.`,
      `CVs saved: ${resumes}. CV Premium: ${premium}. Job applications tracked: ${applications}. Saved jobs: ${saved}.`,
      memberships.length ? `Companies: ${memberships.map((m) => `${m.organization.name} (${m.role})`).join('; ')}.` : 'Not a member of any company workspace.',
      `Open support tickets: ${openTickets}.`,
    ].join(' ');
  }

  private async buildTurns(input: AssistantChatInput, user?: AuthUser): Promise<GeminiTurn[]> {
    const last = input.messages[input.messages.length - 1]!;
    const question =
      last.text?.trim() || (last.images?.length ? 'What do you see in this image, and how can you help?' : '');
    const recentUser = input.messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.text || '(image)')
      .join(' ');
    const [live, who] = await Promise.all([this.liveFacts(), this.userContext(user)]);
    const relevant = retrieve(`${recentUser} ${question}`, 6);

    const context = [
      'KNOWLEDGE (most relevant first):',
      relevant.length ? relevant.map((topic) => topicText(topic, live.vars)).join('\n\n') : '(no exact match; rely on the index and your expertise)',
      '',
      'ALL TOPICS (index):',
      topicIndex(),
      '',
      'SITE PAGES:',
      SITE_PAGES.map((p) => `${p.label} (${p.href})`).join(', '),
      '',
      'LIVE FACTS:',
      live.text,
      '',
      `USER CONTEXT: ${who}`,
      `PAGE: ${pageHint(input.page)}`,
      `LOCALE: ${input.locale ?? 'en'} (reply in this language unless the user clearly wrote in another)`,
      `TODAY: ${new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Africa/Lagos' })}`,
    ].join('\n');

    // Gemini wants alternating turns that start with the user. Keep more turns so follow-ups stay coherent.
    const history = input.messages.slice(-20, -1);
    while (history[0]?.role === 'assistant') history.shift();
    const turns: GeminiTurn[] = [];
    for (const message of history) {
      const role = message.role === 'user' ? 'user' : 'model';
      const last = turns[turns.length - 1];
      // Keep history text-only (images only on the latest turn) to stay within token/size limits.
      if (last?.role === role) last.text += `\n\n${message.text}`;
      else turns.push({ role, text: message.text || '(image)' });
    }
    const lastUser = input.messages[input.messages.length - 1]!;
    const images = (lastUser.images ?? []).map((image) => ({
      mimeType: image.mimeType,
      data: image.data,
    }));
    const finalText = `${context}\n\n---\nRemember prior turns. Answer this next message with a concrete next step:\n${question || '(See attached image — describe and help.)'}`;
    if (turns[turns.length - 1]?.role === 'user') {
      turns[turns.length - 1]!.text += `\n\n${finalText}`;
      if (images.length) turns[turns.length - 1]!.images = images;
    } else {
      turns.push({ role: 'user', text: finalText, images: images.length ? images : undefined });
    }
    return turns;
  }

  // ------------------------------------------------------------------- answers

  /** Streams an answer as events. Falls back to the built-in guide when AI is off or fails before any text. */
  async stream(input: AssistantChatInput, user: AuthUser | undefined, emit: Emit, signal?: AbortSignal): Promise<AssistantReply> {
    const id = randomUUID();
    const last = input.messages[input.messages.length - 1]!;
    const question = last.text?.trim() || (last.images?.length ? 'What do you see in this image, and how can you help?' : '');
    const matched = matchTopic(question);
    const vars = (await this.liveFacts().catch(() => null))?.vars;
    const guide = { ...matched, answer: vars ? fillTemplate(matched.answer, vars) : matched.answer.replace(/\s*\{\{\w+\}\}/g, '') };

    if (this.gemini.isConfigured) {
      let full = '';
      let sent = 0;
      let started = false;
      try {
        const turns = await this.buildTurns(input, user);
        for await (const piece of this.gemini.streamText(SYSTEM, turns, { signal })) {
          if (!started) {
            emit({ type: 'start', id, source: 'ai' });
            started = true;
          }
          full += piece;
          const marker = full.indexOf(META);
          // Hold back a few characters so a half-written marker never reaches the screen.
          const visibleEnd = marker === -1 ? Math.max(sent, full.length - META.length) : marker;
          if (visibleEnd > sent) {
            emit({ type: 'delta', text: full.slice(sent, visibleEnd) });
            sent = visibleEnd;
          }
        }
        const marker = full.indexOf(META);
        const body = (marker === -1 ? full : full.slice(0, marker)).trimEnd();
        if (body.length > sent) emit({ type: 'delta', text: body.slice(sent) });
        if (!body.trim()) throw new Error('empty answer');

        const meta = this.parseMeta(marker === -1 ? '' : full.slice(marker + META.length));
        const reply: AssistantReply = {
          id,
          reply: body.trim(),
          suggestions: meta.suggestions.slice(0, 3),
          links: this.cleanLinks(meta.links, guide.links),
          handoff: meta.handoff || guide.handoff,
          source: 'ai',
        };
        emit({ type: 'done', reply });
        return reply;
      } catch (err) {
        if (signal?.aborted) throw err;
        this.logger.warn(`Assistant AI failed${started ? ' mid-answer' : ''}, using the guide: ${err instanceof Error ? err.message : err}`);
        if (started) {
          const reply: AssistantReply = {
            id,
            reply: full.split(META)[0]!.trim() || guide.answer,
            suggestions: guide.suggestions,
            links: guide.links,
            handoff: guide.handoff,
            source: 'ai',
          };
          emit({ type: 'done', reply });
          return reply;
        }
      }
    }

    // Guide answer, typed out so it feels the same as the AI.
    emit({ type: 'start', id, source: 'guide' });
    const words = guide.answer.split(/(\s+)/);
    for (let i = 0; i < words.length; i += 6) {
      if (signal?.aborted) break;
      emit({ type: 'delta', text: words.slice(i, i + 6).join('') });
      await sleep(28);
    }
    const reply: AssistantReply = { id, reply: guide.answer, suggestions: guide.suggestions, links: guide.links, handoff: guide.handoff, source: 'guide' };
    emit({ type: 'done', reply });
    return reply;
  }

  /** Same answer as the stream, in one JSON response (for clients that cannot read streams). */
  chat(input: AssistantChatInput, user?: AuthUser): Promise<AssistantReply> {
    return this.stream(input, user, () => undefined);
  }

  private parseMeta(raw: string) {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start === -1 || end <= start) return metaSchema.parse({});
    try {
      return metaSchema.parse(JSON.parse(raw.slice(start, end + 1)));
    } catch {
      return metaSchema.parse({});
    }
  }

  private cleanLinks(links: AssistantLink[], fallback: AssistantLink[]) {
    const seen = new Set<string>();
    const safe = links.filter((l) => isAllowedHref(l.href) && !seen.has(l.href) && seen.add(l.href));
    return (safe.length ? safe : fallback).slice(0, 3);
  }

  private resolveTimeZone(tz?: string) {
    const fallback = 'Africa/Lagos';
    if (!tz || !/^[A-Za-z0-9_+\-/]+$/.test(tz)) return fallback;
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return tz;
    } catch {
      return fallback;
    }
  }

  private greetingForHour(hour: number) {
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 22) return 'Good evening';
    return 'Hello';
  }

  async welcome(page: string | undefined, user?: AuthUser, tz?: string): Promise<AssistantWelcome> {
    const zone = this.resolveTimeZone(tz);
    const hourPart = new Intl.DateTimeFormat('en-GB', {
      hour: 'numeric',
      hour12: false,
      timeZone: zone,
    }).formatToParts(new Date()).find((p) => p.type === 'hour')?.value;
    const hour = Number(hourPart ?? 12) % 24;
    const part = this.greetingForHour(hour);
    const name =
      user && user.authType !== 'api_key'
        ? ((await this.prisma.user.findUnique({ where: { id: user.id }, select: { firstName: true } }).catch(() => null))?.firstName ?? '')
        : '';
    const roles = user?.roles ?? [];
    const employer = roles.some((r) => r === UserRole.EMPLOYER || r === UserRole.RECRUITER);
    const talent = roles.includes(UserRole.TALENT);

    let suggestions = GREETING_SUGGESTIONS;
    if (page?.startsWith('/resume-builder')) suggestions = ['Make my CV stand out', 'What do I get with Premium?', 'How do I download my CV?'];
    else if (page?.startsWith('/jobs')) suggestions = ['Find jobs in Lagos', 'How does Easy Apply work?', 'Interview tips'];
    else if (page?.startsWith('/dashboard/ats') || page === '/ats' || page?.startsWith('/hiring-agents')) suggestions = ['How do I post a job?', 'What can Hiring Agents do?', 'How do I invite my team?'];
    else if (page?.startsWith('/developers') || page?.startsWith('/dashboard/developer')) suggestions = ['Show me an API example', 'How do webhooks work?', 'How do I get a sandbox key?'];
    else if (page?.startsWith('/auth')) suggestions = ['I forgot my password', 'It says no account found', 'My account is locked'];
    else if (employer) suggestions = ['Request talent', 'What can Hiring Agents do?', 'How do I post a job?'];
    else if (talent) suggestions = ['Make my CV stand out', 'Find jobs in Nigeria', 'Interview tips'];

    return {
      greeting: `${part}${name ? `, ${name}` : ''} — I'm Kobee`,
      intro: employer
        ? 'Your virtual hiring co-pilot on Dealo. Ask me about vetted shortlists, ₦70k/₦100k per-recruitment processing, PDF contracts, or HR strategy — or tap WhatsApp anytime.'
        : talent
          ? 'Your virtual career co-pilot on Dealo. I can rewrite your CV, prep interviews, find Nigerian & remote roles, or even help with technical & Python prep.'
          : 'Your virtual co-pilot on Dealo — sharp on Nigerian jobs, CVs, hiring, Partner channels, and tech prep. Ask me anything and let’s connect the dots.',
      suggestions: suggestions.slice(0, 4),
      aiEnabled: this.gemini.isConfigured,
    };
  }

  async feedback(input: AssistantFeedbackInput, user?: AuthUser) {
    await this.audit.record({
      action: input.rating === 'up' ? 'ASSISTANT_FEEDBACK_UP' : 'ASSISTANT_FEEDBACK_DOWN',
      entityType: 'Assistant',
      entityId: input.messageId,
      actorId: user && user.authType !== 'api_key' ? user.id : undefined,
      metadata: { page: input.page, question: input.question.slice(0, 500), answer: input.answer.slice(0, 1500), comment: input.comment },
    });
    return { success: true };
  }

  /** A guest wants a person: email the team with the chat so they can reply, and confirm to the guest. */
  async handoff(input: AssistantHandoffInput) {
    const email = normalizeEmail(input.email);
    const transcript = transcriptText(input.transcript);

    await this.audit.record({
      action: 'ASSISTANT_HANDOFF',
      entityType: 'Contact',
      metadata: { name: input.name, email, page: input.page, messages: input.transcript.length },
    });

    const admins = await this.prisma.userRoleAssignment.findMany({
      where: { role: { code: { in: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATIONS] } } },
      include: { user: { select: { email: true } } },
      take: 40,
    });
    const recipients = [...new Set(admins.map((a) => a.user.email).filter((e): e is string => Boolean(e)))];

    const html = `<p><strong>${escapeHtml(input.name)}</strong> (${escapeHtml(email)}) asked for a person from Dealo AI Assistant${input.page ? ` on <code>${escapeHtml(input.page)}</code>` : ''}.</p>
<p><strong>Message:</strong><br/>${escapeHtml(input.message).replace(/\n/g, '<br/>')}</p>
${transcript ? `<p><strong>Chat so far:</strong></p><pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(transcript)}</pre>` : ''}
<p>Answer them at <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>.</p>`;

    await Promise.all(
      recipients.map((to) =>
        this.email
          .send({
            to,
            subject: `[Dealo AI] ${input.name}: ${input.message.slice(0, 60)}`,
            html,
            text: `${input.name} (${email}) asked for a person.\n\n${input.message}\n\n${transcript}`,
          })
          .catch((err: unknown) => this.logger.warn(`Handoff email to staff failed: ${err instanceof Error ? err.message : err}`)),
      ),
    );

    await this.email
      .send({
        to: email,
        subject: 'We got your message — Dealo',
        html: `<p>Hi ${escapeHtml(input.name)},</p><p>Thanks for reaching out. A person from the Dealo team will reply to this email soon.</p><p><em>Your message:</em> ${escapeHtml(input.message)}</p>`,
        text: `Hi ${input.name}, thanks for reaching out. A person from the Dealo team will reply to this email soon. Your message: ${input.message}`,
      })
      .catch((err: unknown) => this.logger.warn(`Handoff acknowledgement failed: ${err instanceof Error ? err.message : err}`));

    return { success: true, message: 'Thanks! A person from our team will reply by email soon.' };
  }
}
