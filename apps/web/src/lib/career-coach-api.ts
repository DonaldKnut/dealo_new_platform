import { apiFetch } from '@/lib/api';

export type MockStart = {
  sessionId: string;
  opener: string;
  total: number;
  question: { id: string; prompt: string; tip?: string } | null;
};

export type MockAnswerResult = {
  sessionId: string;
  feedback: {
    score: number;
    strengths: string[];
    improvements: string[];
    modelAnswer: string;
    nextPrompt: string | null;
    done: boolean;
  };
  question: { id: string; prompt: string; tip?: string } | null;
  progress: { answered: number; total: number };
};

export type NegotiateResult = {
  summary: string;
  targetRange: { low: number; mid: number; high: number; currency: string; period: string };
  counterOffer: number;
  talkingPoints: string[];
  emailDraft: string;
  risks: string[];
};

export const careerCoachApi = {
  startInterview: (body: { role: string; industry?: string; level?: string; focus?: string }) =>
    apiFetch<MockStart>('/career/mock-interview/start', { method: 'POST', json: body }),
  answerInterview: (body: { sessionId: string; answer: string }) =>
    apiFetch<MockAnswerResult>('/career/mock-interview/answer', { method: 'POST', json: body }),
  negotiate: (body: Record<string, unknown>) => apiFetch<NegotiateResult>('/career/negotiate', { method: 'POST', json: body }),
};
