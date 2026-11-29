'use client';

import { ServiceType } from '@dealo/shared';
import { pdf } from '@react-pdf/renderer';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { useModal } from '@/components/modals/modal-context';
import { cn } from '@/lib/utils';

import { CONTRACTS, type ContractSlug, type ContractSpec } from './contract-data';
import { ContractPdfDocument } from './contract-pdf-document';

export function ContractPdfViewer({ spec }: { spec: ContractSpec }) {
  const { open } = useModal();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [building, setBuilding] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'pdf' | 'reader'>('pdf');

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setBuilding(true);
    setError(null);

    pdf(<ContractPdfDocument spec={spec} />)
      .toBlob()
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch(() => {
        if (active) setError('Could not render inline PDF preview in this browser. Switch to Clean Reader or download below.');
      })
      .finally(() => {
        if (active) setBuilding(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [spec]);

  const fileName = `Dealo-${spec.slug === 'direct-recruitment' ? 'Direct-Recruitment' : 'Managed-Staffing-EOR'}-Agreement.pdf`;
  const otherSlug: ContractSlug =
    spec.slug === 'direct-recruitment' ? 'managed-staffing' : 'direct-recruitment';
  const otherSpec = CONTRACTS[otherSlug];

  return (
    <div className="container-page pt-24 pb-20">
      {/* Top breadcrumb + switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={spec.slug === 'direct-recruitment' ? '/services/direct-recruitment' : '/services/managed-staffing'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground/80 transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {spec.slug === 'direct-recruitment' ? 'Direct Recruitment' : 'Managed Staffing'}
        </Link>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1">
          {(['direct-recruitment', 'managed-staffing'] as const).map((slug) => {
            const active = slug === spec.slug;
            return (
              <Link
                key={slug}
                href={`/contracts/${slug}`}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'bg-brand text-white dark:text-[#071f14]'
                    : 'text-foreground/75 hover:text-foreground',
                )}
              >
                {slug === 'direct-recruitment' ? 'Direct Recruitment (₦100k / hire)' : 'Managed Staffing (₦70k / hire)'}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Header + Action Toolbar */}
      <div className="mt-6 rounded-3xl border border-border bg-surface-elevated p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
              <FileText className="h-3.5 w-3.5" />
              Official Contract · {spec.docRef}
            </div>
            <h1 className="display-title mt-3 text-2xl font-bold text-foreground sm:text-4xl">
              {spec.shortTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">
              {spec.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {pdfUrl ? (
              <>
                <a
                  href={pdfUrl}
                  download={fileName}
                  className="btn-primary inline-flex items-center gap-2 text-sm"
                >
                  <Download className="h-4 w-4" />
                  Download PDF
                </a>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center gap-2 text-sm"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in new tab
                </a>
              </>
            ) : null}
            <button
              type="button"
              onClick={() =>
                open('hire', {
                  hirePrefill: {
                    serviceType:
                      spec.slug === 'direct-recruitment'
                        ? ServiceType.DIRECT_RECRUITMENT
                        : ServiceType.MANAGED_STAFFING,
                  },
                })
              }
              className="btn-secondary inline-flex items-center gap-2 text-sm"
            >
              <Sparkles className="h-4 w-4 text-brand" />
              Start verified onboarding
            </button>
          </div>
        </div>

        {/* Transparent Fee Breakdown Summary Strip */}
        <div className="mt-6 rounded-2xl border border-brand/25 bg-brand-soft/40 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold tracking-wider text-brand uppercase">
                100% Fee Transparency · {spec.verificationFee}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-foreground">{spec.validityLabel}</p>
            </div>
            <div className="inline-flex rounded-xl border border-border bg-surface-elevated p-1">
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-semibold transition',
                  viewMode === 'pdf' ? 'bg-foreground text-background' : 'text-foreground/75 hover:text-foreground',
                )}
              >
                Live PDF Viewer
              </button>
              <button
                type="button"
                onClick={() => setViewMode('reader')}
                className={cn(
                  'rounded-lg px-3 py-1 text-xs font-semibold transition',
                  viewMode === 'reader' ? 'bg-foreground text-background' : 'text-foreground/75 hover:text-foreground',
                )}
              >
                Clean Web Reader
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {spec.feeItems.map((row) => (
              <div
                key={row.item}
                className="rounded-xl border border-border/80 bg-surface-elevated p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-foreground">{row.item}</span>
                  <span className="shrink-0 rounded-full bg-brand/15 px-2 py-0.5 text-xs font-bold text-brand">
                    {row.amount}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">{row.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Viewer Area */}
      <div className="mt-6">
        {viewMode === 'pdf' ? (
          <div className="overflow-hidden rounded-3xl border border-border bg-surface-elevated shadow-lg">
            {building ? (
              <div className="flex h-[75vh] min-h-[540px] flex-col items-center justify-center gap-3 p-8 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-brand" />
                <p className="text-sm font-semibold text-foreground">
                  Preparing {spec.shortTitle} PDF…
                </p>
                <p className="text-xs text-foreground/70">
                  Generating your live readable contract with Schedule A fee breakdown.
                </p>
              </div>
            ) : error || !pdfUrl ? (
              <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                <p className="text-sm font-semibold text-foreground">{error ?? 'PDF preview unavailable.'}</p>
                <button
                  type="button"
                  onClick={() => setViewMode('reader')}
                  className="btn-primary text-sm"
                >
                  Open Clean Web Reader
                </button>
              </div>
            ) : (
              <iframe
                src={`${pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
                title={spec.fullTitle}
                className="h-[82vh] min-h-[640px] w-full border-0 bg-white"
              />
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-surface-elevated p-6 shadow-sm sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
              <div>
                <p className="text-xs font-bold tracking-wider text-brand uppercase">
                  {spec.docRef} · Effective {spec.effectiveDate}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
                  {spec.fullTitle}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
                <ShieldCheck className="h-4 w-4" />
                {spec.verificationFee}
              </span>
            </div>

            <div className="mt-6 space-y-7">
              {spec.sections.map((sec) => (
                <section key={sec.heading}>
                  <h3 className="font-display text-lg font-bold text-foreground">{sec.heading}</h3>
                  <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-foreground/85">
                    {sec.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  {sec.bullets ? (
                    <ul className="mt-3 space-y-2">
                      {sec.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2 text-sm text-foreground/85">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer cross-link */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5">
        <div>
          <p className="text-xs font-bold tracking-wider text-brand uppercase">Compare agreements</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground">
            Also review our {otherSpec.shortTitle} ({otherSpec.verificationFee})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/contracts/${otherSlug}`} className="btn-secondary text-sm">
            Open {otherSpec.shortTitle} PDF
          </Link>
          <Link href="/terms" className="text-sm font-semibold text-brand hover:underline">
            Terms of Service
          </Link>
          <Link href="/privacy" className="text-sm font-semibold text-brand hover:underline">
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
}
