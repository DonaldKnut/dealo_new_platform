'use client';

import { formatMinor, type PremiumOffer } from '@dealo/shared';
import { CreditCard, Crown, FileText, Loader2, Lock, MessageCircle, Palette, ShieldCheck, Sparkles, Stamp, Target, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api';
import { openPaystackCheckout } from '@/lib/paystack-popup';
import { resumeApi } from '@/lib/resume-api';

const PREMIUM_FEATURES = [
  { icon: Palette, title: 'Premium templates & fonts', body: 'Executive to Compact, plus Source Serif, DM Sans and more.' },
  { icon: Sparkles, title: 'AI writing help', body: 'Stronger bullet points and a profile written for you.' },
  { icon: Target, title: 'Job Agent + tailor', body: 'More daily applies, AI cover notes, email apply, and job-fit tips.' },
  { icon: FileText, title: 'More CVs and cover letters', body: 'Keep up to 20 of each.' },
  { icon: Stamp, title: 'No Dealo footer', body: 'Your PDF carries only your name.' },
  { icon: Crown, title: 'Any colour and art', body: 'Match your industry with full colour and corner art.' },
];

export function PremiumSheet({
  open,
  onClose,
  reason,
  onUseFree,
  onUnlocked,
  offer,
}: {
  open: boolean;
  onClose: () => void;
  reason?: string;
  onUseFree?: () => void;
  onUnlocked?: () => void;
  /** From the plan endpoint; works plug-and-play once PAYSTACK_SECRET_KEY is set. */
  offer?: PremiumOffer;
}) {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/[^\d]/g, '');
  const toast = useToast();
  const [paying, setPaying] = useState(false);
  const canPay = Boolean(offer?.paymentsEnabled);

  const pay = async () => {
    setPaying(true);
    try {
      const { authorizationUrl, accessCode, reference } = await resumeApi.checkoutPremium();
      const mode = await openPaystackCheckout({
        accessCode,
        authorizationUrl,
        onSuccess: async (ref) => {
          try {
            const verified = await resumeApi.verifyPremium(ref || reference);
            if (verified.status === 'PAID' || verified.premium) {
              toast.success('Dealo Premium unlocked!', 'All tailored features, templates and AI tools are active now.');
              onUnlocked?.();
              onClose();
              if (!onUnlocked) window.location.reload();
            } else {
              toast.info('Confirming payment', 'Paystack received your payment — Premium will switch on in a moment.');
              onClose();
            }
          } catch {
            toast.info('Payment received', 'Refreshing your plan status…');
            window.location.reload();
          } finally {
            setPaying(false);
          }
        },
        onCancel: () => {
          setPaying(false);
        },
        onError: (msg) => {
          toast.error('Payment failed', msg);
          setPaying(false);
        },
      });
      if (mode === 'modal') {
        // Keep spinner subtle only while Paystack modal is opening; callbacks handle final state
      }
    } catch (err) {
      toast.error('Could not start Paystack checkout', err instanceof ApiError ? err.message : 'Check Paystack keys or try WhatsApp.');
      setPaying(false);
    }
  };
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-brand text-white shadow-xs">
            <Crown className="h-4 w-4" />
          </span>
          <span>Unlock Dealo Premium</span>
        </span>
      }
    >
      <div className="space-y-4 py-2">
        {reason ? (
          <p className="rounded-xl border border-amber-400/35 bg-amber-400/12 px-3.5 py-2.5 text-sm font-medium text-amber-900 dark:text-amber-200">
            {reason}
          </p>
        ) : null}

        <ul className="grid gap-2 min-[400px]:grid-cols-2">
          {PREMIUM_FEATURES.map((f) => (
            <li key={f.title} className="flex gap-2.5 rounded-xl border border-border bg-surface/60 p-2.5">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300/35 to-brand/20 text-amber-700 dark:text-amber-300">
                <f.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{f.title}</span>
                <span className="block text-xs text-muted">{f.body}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="relative overflow-hidden rounded-2xl border border-brand/35 bg-gradient-to-br from-[#071f14] via-[#0b2b1c] to-[#0f3825] p-4 text-white shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10.5px] font-bold tracking-wider text-[#9dff6b] uppercase">
                Instant Tailored Access · No Auto-Renewal
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {offer ? formatMinor(offer.priceMinor, offer.currency) : '₦5,000'}
              </p>
              <p className="text-xs text-white/75">
                {offer ? `Full access for ${offer.periodDays} days · Card, Transfer or USSD` : 'Card, Bank Transfer or USSD via Paystack'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-[#9dff6b]" /> Secured by Paystack
            </span>
          </div>
          {!canPay ? (
            <p className="mt-2.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] text-white/80">
              Online Paystack checkout activates automatically once live/test keys are connected — or tap WhatsApp below for instant activation.
            </p>
          ) : null}
        </div>

        <div className="grid gap-2 min-[340px]:grid-cols-2">
          {canPay ? (
            <button type="button" className="btn-primary text-sm" onClick={() => void pay()} disabled={paying}>
              {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {paying ? 'Opening Paystack…' : 'Pay with Paystack'}
            </button>
          ) : whatsapp ? (
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi Dealo, I would like to unlock Dealo Premium.')}`} target="_blank" rel="noreferrer" className="btn-primary text-sm">
              <MessageCircle className="h-4 w-4" /> Unlock via WhatsApp
            </a>
          ) : (
            <Link href="/contact" className="btn-primary text-sm">
              <MessageCircle className="h-4 w-4" /> Unlock Premium
            </Link>
          )}
          {onUseFree ? (
            <button type="button" className="btn-secondary text-sm" onClick={onUseFree}>
              Use a free design
            </button>
          ) : (
            <button type="button" className="btn-secondary text-sm" onClick={onClose}>
              Not now
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}

export function AuthGateSheet({ open, onClose, onGo }: { open: boolean; onClose: () => void; onGo: (to: 'register' | 'login') => void }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-4 w-4 text-brand" /> One quick step
        </span>
      }
    >
      <div className="space-y-4 py-2">
        <p className="text-sm text-foreground">Create a free Dealo account to download your CV as a PDF.</p>
        <ul className="space-y-1.5 text-xs text-muted">
          <li>• Your CV is saved on this phone, so nothing is lost.</li>
          <li>• Edit and download it again any time.</li>
          <li>• Choose to let Dealo recruiters find you for jobs.</li>
        </ul>
        <div className="grid gap-2 min-[340px]:grid-cols-2">
          <button type="button" className="btn-primary text-sm" onClick={() => onGo('register')}>
            <UserPlus className="h-4 w-4" /> Create free account
          </button>
          <button type="button" className="btn-secondary text-sm" onClick={() => onGo('login')}>
            I have an account
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
