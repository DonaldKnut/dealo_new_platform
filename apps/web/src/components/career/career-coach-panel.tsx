'use client';

import { Loader2, MessageSquareQuote, Scale, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';

import { FormField } from '@/components/forms/form-field';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api';
import { careerCoachApi, type MockAnswerResult, type MockStart, type NegotiateResult } from '@/lib/career-coach-api';
import { cn } from '@/lib/utils';

type Tab = 'interview' | 'negotiate';

export function CareerCoachPanel() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('interview');

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" /> Career coach
        </p>
        <h1 className="mt-1 font-display text-3xl text-foreground">Practice and negotiate with AI</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Mock interviews tailored to your role, plus counteroffer packs you can send with confidence — not generic LinkedIn tips.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <TabButton active={tab === 'interview'} onClick={() => setTab('interview')} icon={MessageSquareQuote} label="Mock interview" />
        <TabButton active={tab === 'negotiate'} onClick={() => setTab('negotiate')} icon={Scale} label="Negotiate offer" />
      </div>

      {tab === 'interview' ? <InterviewPane toast={toast} /> : <NegotiatePane toast={toast} />}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Scale;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition',
        active ? 'border-brand bg-brand text-white dark:text-[#071f14]' : 'border-border text-muted hover:text-foreground',
      )}
    >
      <Icon className="h-4 w-4" /> {label}
    </button>
  );
}

function InterviewPane({ toast }: { toast: ReturnType<typeof useToast> }) {
  const [role, setRole] = useState('Software engineer');
  const [industry, setIndustry] = useState('Technology');
  const [level, setLevel] = useState<'intern' | 'graduate' | 'mid' | 'senior'>('mid');
  const [focus, setFocus] = useState('');
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<MockStart | null>(null);
  const [answer, setAnswer] = useState('');
  const [last, setLast] = useState<MockAnswerResult | null>(null);
  const [question, setQuestion] = useState<MockStart['question']>(null);

  const start = async () => {
    setBusy(true);
    setLast(null);
    try {
      const res = await careerCoachApi.startInterview({ role, industry, level, focus: focus || undefined });
      setSession(res);
      setQuestion(res.question);
      setAnswer('');
    } catch (err) {
      toast.error('Could not start interview', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!session || !answer.trim()) return;
    setBusy(true);
    try {
      const res = await careerCoachApi.answerInterview({ sessionId: session.sessionId, answer });
      setLast(res);
      setQuestion(res.question);
      setAnswer('');
      if (res.feedback.done) setSession(null);
    } catch (err) {
      toast.error('Could not score answer', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-4 rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5">
        <FormField label="Role">
          <input className="input-field" value={role} onChange={(e) => setRole(e.target.value)} maxLength={120} />
        </FormField>
        <FormField label="Industry" optional>
          <input className="input-field" value={industry} onChange={(e) => setIndustry(e.target.value)} maxLength={120} />
        </FormField>
        <FormField label="Level">
          <select className="input-field" value={level} onChange={(e) => setLevel(e.target.value as typeof level)}>
            <option value="intern">Intern</option>
            <option value="graduate">Graduate</option>
            <option value="mid">Mid-level</option>
            <option value="senior">Senior</option>
          </select>
        </FormField>
        <FormField label="Focus" optional hint="e.g. system design, behavioural, sales discovery">
          <input className="input-field" value={focus} onChange={(e) => setFocus(e.target.value)} maxLength={240} />
        </FormField>
        <button type="button" className="btn-primary w-full" disabled={busy || role.trim().length < 2} onClick={() => void start()}>
          {busy && !session ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Start mock interview
        </button>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5">
        {session?.opener ? <p className="text-sm text-muted">{session.opener}</p> : <p className="text-sm text-muted">Start a session to get role-specific questions.</p>}
        {question ? (
          <div className="rounded-xl border border-brand/30 bg-brand-soft/40 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">Question</p>
            <p className="mt-1 text-sm font-medium text-foreground">{question.prompt}</p>
            {question.tip ? <p className="mt-2 text-xs text-muted">Tip: {question.tip}</p> : null}
          </div>
        ) : null}
        {question ? (
          <>
            <FormField label="Your answer">
              <textarea className="input-field min-h-[8rem]" value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={4000} />
            </FormField>
            <button type="button" className="btn-primary" disabled={busy || answer.trim().length < 10} onClick={() => void submit()}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Get feedback
            </button>
          </>
        ) : null}
        {last ? (
          <div className="space-y-2 rounded-xl border border-border bg-surface p-3 text-sm">
            <p className="font-semibold text-foreground">Score: {last.feedback.score}/10</p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {last.feedback.strengths.map((s) => (
                <li key={s}>Strength: {s}</li>
              ))}
              {last.feedback.improvements.map((s) => (
                <li key={s}>Improve: {s}</li>
              ))}
            </ul>
            <p className="text-muted">
              <span className="font-semibold text-foreground">Model answer:</span> {last.feedback.modelAnswer}
            </p>
            <p className="text-xs text-muted">
              Progress {last.progress.answered}/{last.progress.total}
              {last.feedback.done ? ' · Session complete' : ''}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function NegotiatePane({ toast }: { toast: ReturnType<typeof useToast> }) {
  const [form, setForm] = useState({
    role: 'Software engineer',
    company: '',
    location: 'Lagos',
    currency: 'NGN',
    baseOffer: '450000',
    period: 'month' as 'month' | 'year' | 'day',
    benefits: '',
    yourAsk: '',
    leverage: '',
    experienceYears: '3',
  });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<NegotiateResult | null>(null);

  const run = async () => {
    setBusy(true);
    try {
      const res = await careerCoachApi.negotiate({
        role: form.role,
        company: form.company || undefined,
        location: form.location || undefined,
        currency: form.currency,
        baseOffer: Number(form.baseOffer),
        period: form.period,
        benefits: form.benefits || undefined,
        yourAsk: form.yourAsk ? Number(form.yourAsk) : undefined,
        leverage: form.leverage || undefined,
        experienceYears: form.experienceYears ? Number(form.experienceYears) : undefined,
      });
      setResult(res);
    } catch (err) {
      toast.error('Could not build counteroffer', err instanceof ApiError ? err.message : 'Try again');
    } finally {
      setBusy(false);
    }
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5">
        <FormField label="Role">
          <input className="input-field" value={form.role} onChange={set('role')} />
        </FormField>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Company" optional>
            <input className="input-field" value={form.company} onChange={set('company')} />
          </FormField>
          <FormField label="Location" optional>
            <input className="input-field" value={form.location} onChange={set('location')} />
          </FormField>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <FormField label="Offer amount">
            <input className="input-field" inputMode="numeric" value={form.baseOffer} onChange={set('baseOffer')} />
          </FormField>
          <FormField label="Currency">
            <input className="input-field" value={form.currency} onChange={set('currency')} />
          </FormField>
          <FormField label="Period">
            <select className="input-field" value={form.period} onChange={set('period')}>
              <option value="month">Month</option>
              <option value="year">Year</option>
              <option value="day">Day</option>
            </select>
          </FormField>
        </div>
        <FormField label="Your target ask" optional>
          <input className="input-field" inputMode="numeric" value={form.yourAsk} onChange={set('yourAsk')} />
        </FormField>
        <FormField label="Benefits" optional>
          <textarea className="input-field min-h-[4rem]" value={form.benefits} onChange={set('benefits')} />
        </FormField>
        <FormField label="Leverage" optional hint="Competing offers, scarce skills, urgent start date…">
          <textarea className="input-field min-h-[4rem]" value={form.leverage} onChange={set('leverage')} />
        </FormField>
        <button type="button" className="btn-primary w-full" disabled={busy} onClick={() => void run()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scale className="h-4 w-4" />}
          Generate counteroffer
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-surface-elevated p-4 sm:p-5">
        {!result ? (
          <p className="text-sm text-muted">Paste the offer details. We’ll return a target range, talking points, and an email draft.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <p className="text-foreground">{result.summary}</p>
            <p className="font-semibold text-foreground">
              Counter: {result.counterOffer.toLocaleString()} {result.targetRange.currency}/{result.targetRange.period}
            </p>
            <p className="text-muted">
              Range {result.targetRange.low.toLocaleString()} – {result.targetRange.high.toLocaleString()} (mid {result.targetRange.mid.toLocaleString()})
            </p>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {result.talkingPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <div>
              <p className="font-semibold text-foreground">Email draft</p>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-border bg-surface p-3 text-xs text-muted">{result.emailDraft}</pre>
            </div>
            {result.risks.length ? (
              <ul className="list-disc space-y-1 pl-5 text-amber-700 dark:text-amber-300">
                {result.risks.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
