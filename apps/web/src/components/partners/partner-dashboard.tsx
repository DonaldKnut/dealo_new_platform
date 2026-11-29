'use client';

import {
  AlertTriangle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Globe,
  Layers,
  LoaderCircle,
  MessageCircle,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  Webhook,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api';
import {
  partnersApi,
  type BridgeSubmissionStatus,
  type ChannelBridgePlatform,
  type ParsedBridgePreview,
  type PartnerApplicationRecord,
  type PartnerDashboardResponse,
  type PartnerTier,
} from '@/lib/partners-api';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1').replace(/\/$/, '');

type TabId = 'bridge' | 'submissions' | 'applicants' | 'payouts' | 'applications';

function formatNgn(minor: number): string {
  const naira = Math.round(minor / 100);
  return `₦${naira.toLocaleString('en-NG')}`;
}

function platformLabel(p: ChannelBridgePlatform): string {
  switch (p) {
    case 'TELEGRAM':
      return 'Telegram';
    case 'WHATSAPP':
      return 'WhatsApp';
    case 'LINKEDIN':
      return 'LinkedIn';
    case 'X_TWITTER':
      return 'X (Twitter)';
    case 'FACEBOOK':
      return 'Facebook';
    case 'WEB_LINK':
      return 'Web Link';
    case 'CUSTOM_WEBHOOK':
      return 'Custom Webhook';
  }
}

function statusPill(status: BridgeSubmissionStatus) {
  switch (status) {
    case 'PUBLISHED':
      return { label: 'Live on Dealo', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' };
    case 'PENDING_REVIEW':
      return { label: 'In Verification', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' };
    case 'REJECTED_SCAM':
      return { label: 'Blocked · Fee/Scam', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' };
    case 'REJECTED_INCOMPLETE':
      return { label: 'Needs Details', cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30' };
    default:
      return { label: status, cls: 'bg-brand-soft text-brand border-brand/25' };
  }
}

function webhookUrlFor(platform: ChannelBridgePlatform, secret: string): string {
  if (platform === 'TELEGRAM') return `${API_BASE}/partners/bridge/webhooks/telegram/${secret}`;
  if (platform === 'WHATSAPP') return `${API_BASE}/partners/bridge/webhooks/whatsapp/${secret}`;
  return `${API_BASE}/partners/bridge/webhooks/generic/${secret}`;
}

export function PartnerDashboard() {
  const { push: pushToast } = useToast();
  const [data, setData] = useState<PartnerDashboardResponse | null>(null);
  const [applications, setApplications] = useState<PartnerApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('bridge');

  // Paste/Forward Importer state
  const [postPlatform, setPostPlatform] = useState<ChannelBridgePlatform>('TELEGRAM');
  const [postChannelId, setPostChannelId] = useState<string>('');
  const [rawText, setRawText] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [preview, setPreview] = useState<ParsedBridgePreview | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [ingesting, setIngesting] = useState(false);

  // Add Channel state
  const [newPlatform, setNewPlatform] = useState<ChannelBridgePlatform>('TELEGRAM');
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [addingChannel, setAddingChannel] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Moderation busy state
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setForbidden(false);
    try {
      const dash = await partnersApi.dashboard();
      setData(dash);
      if (dash.isStaff) {
        const apps = await partnersApi.listApplications();
        setApplications(apps);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setForbidden(true);
      } else {
        setError(err instanceof ApiError ? err.message : 'Unable to load Partner Hub.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handlePreview() {
    if (rawText.trim().length < 15) {
      pushToast({ tone: 'error', title: 'Paste a fuller job post (at least 15 characters).' });
      return;
    }
    setPreviewing(true);
    try {
      const res = await partnersApi.previewBridge(rawText);
      setPreview(res);
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'Preview failed.' });
    } finally {
      setPreviewing(false);
    }
  }

  async function handleIngest(e: FormEvent) {
    e.preventDefault();
    if (rawText.trim().length < 20) {
      pushToast({ tone: 'error', title: 'Job post must be at least 20 characters.' });
      return;
    }
    setIngesting(true);
    try {
      const sub = await partnersApi.ingestBridge({
        platform: postPlatform,
        channelId: postChannelId || undefined,
        rawText,
        sourceUrl: sourceUrl || undefined,
      });
      pushToast({
        tone: sub.status === 'REJECTED_SCAM' ? 'error' : 'success',
        title:
          sub.status === 'REJECTED_SCAM'
            ? 'Blocked by Safety Gate: post mentions applicant fees or scam signals.'
            : 'Post bridged! Sent to Dealo verification queue.',
      });
      setRawText('');
      setSourceUrl('');
      setPreview(null);
      await load();
      setTab('submissions');
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'Could not bridge post.' });
    } finally {
      setIngesting(false);
    }
  }

  async function handleAddChannel(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newHandle.trim()) return;
    setAddingChannel(true);
    try {
      await partnersApi.createChannel({
        platform: newPlatform,
        name: newName,
        handleOrUrl: newHandle,
      });
      pushToast({ tone: 'success', title: 'Channel connected! Copy your webhook URL below.' });
      setNewName('');
      setNewHandle('');
      await load();
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'Failed to connect channel.' });
    } finally {
      setAddingChannel(false);
    }
  }

  async function handleReviewSubmission(id: string, decision: 'PUBLISH' | 'REJECT_SCAM' | 'REJECT_INCOMPLETE') {
    setBusyId(id);
    try {
      await partnersApi.reviewSubmission(id, { decision });
      pushToast({
        tone: 'success',
        title: decision === 'PUBLISH' ? 'Published live to Dealo Job Board & Job Agent!' : 'Submission updated.',
      });
      await load();
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'Action failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReviewApp(id: string, status: 'APPROVED' | 'REJECTED', tier: PartnerTier = 'STARTER') {
    setBusyId(id);
    try {
      await partnersApi.reviewApplication(id, { status, tier });
      pushToast({
        tone: 'success',
        title:
          status === 'APPROVED'
            ? 'Partner approved! JOB_PARTNER role & channel bridge provisioned.'
            : 'Application rejected.',
      });
      await load();
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'Review failed.' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerifyKyc(id: string) {
    setBusyId(id);
    try {
      const res = await partnersApi.verifyKyc(id);
      pushToast({
        tone: res.verified ? 'success' : res.mode === 'MANUAL_READY' ? 'info' : 'error',
        title: res.message,
      });
      await load();
    } catch (err) {
      pushToast({ tone: 'error', title: err instanceof ApiError ? err.message : 'KYC check failed.' });
    } finally {
      setBusyId(null);
    }
  }

  function copyText(id: string, value: string) {
    void navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
  }

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center gap-2 text-sm text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin" />
        Loading Partner Hub…
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-surface-elevated p-8 text-center shadow-sm">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Sparkles className="h-6 w-6" />
        </span>
        <h1 className="display-title mt-4 text-2xl text-foreground">Unlock the Dealo Partner Hub</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          The Partner Hub is available to verified Telegram, WhatsApp, and community job partners. Complete
          the 2-minute verification form to start bridging jobs and earning 15%–35% placement shares.
        </p>
        <Link href="/partners#apply" className="btn-primary mt-6 inline-flex items-center gap-2">
          Apply as a Job Partner
        </Link>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-danger/30 bg-danger/5 p-6 text-sm text-danger">
        {error ?? 'Could not load Partner Hub.'}
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string; count?: number }> = [
    { id: 'bridge', label: 'Channel Bridge Studio', count: data.channels.length },
    { id: 'submissions', label: 'Verification Queue', count: data.submissions.length },
    { id: 'applicants', label: 'Scoped Applicants', count: data.scopedApplicants.length },
    { id: 'payouts', label: 'Payout Ledger', count: data.payouts.length },
    ...(data.isStaff
      ? [{ id: 'applications' as const, label: 'Partner Applications (Staff)', count: applications.filter((a) => a.status === 'PENDING').length }]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Premium Partner Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-brand/25 bg-[#051d14] p-6 text-white shadow-lg sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 right-10 h-56 w-56 rounded-full bg-[#9dff6b]/15 blur-3xl"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#9dff6b]/30 bg-[#9dff6b]/10 px-3 py-1 text-[11px] font-bold tracking-wider text-[#9dff6b] uppercase">
              <BadgeCheck className="h-3.5 w-3.5" />
              {data.isStaff ? 'Staff Moderation & Partner Hub' : `Verified ${data.tier} Partner · ${data.sharePct}% Share`}
            </div>
            <h1 className="display-title mt-3 text-2xl text-white sm:text-3xl">
              Multi-Platform Job Bridge &amp; Partner Hub
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-white/70">
              Bridge Telegram, WhatsApp, X, LinkedIn, or any custom webhook into Dealo’s Job Board &amp; AI
              Job Agent. Every application lands cleanly with CVs and coarse hiring status—no DMs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {/* KPI Strip */}
        <div className="relative mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Active Bridges', value: String(data.stats.connectedChannels), sub: 'Telegram · WhatsApp · Web' },
            { label: 'Live Bridged Jobs', value: String(data.stats.publishedJobs), sub: `${data.stats.pendingReview} in review` },
            { label: 'Scoped Applicants', value: String(data.stats.totalApplicants), sub: `${data.stats.hiredCount} confirmed hires` },
            { label: '90-Day Hold', value: formatNgn(data.stats.holdingMinor), sub: 'Replacement window' },
            { label: 'Eligible / Paid', value: formatNgn(data.stats.eligibleMinor + data.stats.paidMinor), sub: `${data.sharePct}% fair split` },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
              <p className="text-[11px] font-medium text-white/60">{kpi.label}</p>
              <p className="mt-1 font-display text-xl font-semibold text-[#9dff6b]">{kpi.value}</p>
              <p className="mt-0.5 text-[11px] text-white/55">{kpi.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? 'bg-brand text-white dark:text-[#051d14]'
                : 'border border-border bg-surface-elevated text-muted hover:text-foreground'
            }`}
          >
            {t.label}
            {typeof t.count === 'number' ? (
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  tab === t.id ? 'bg-black/20 text-white dark:text-[#051d14]' : 'bg-surface text-foreground'
                }`}
              >
                {t.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* TAB 1: Channel Bridge Studio */}
      {tab === 'bridge' ? (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Paste / Forward Importer */}
          <div className="rounded-3xl border border-border bg-surface-elevated p-6 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Send className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">Instant Post Bridge (Paste or Forward)</h2>
                <p className="text-xs text-muted">
                  Paste any Telegram, WhatsApp, X, or LinkedIn job post. Dealo parses it and runs anti-scam checks.
                </p>
              </div>
            </div>

            <form onSubmit={handleIngest} className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-foreground">Source platform</label>
                  <select
                    value={postPlatform}
                    onChange={(e) => setPostPlatform(e.target.value as ChannelBridgePlatform)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="TELEGRAM">Telegram</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="X_TWITTER">X (Twitter)</option>
                    <option value="LINKEDIN">LinkedIn</option>
                    <option value="FACEBOOK">Facebook</option>
                    <option value="WEB_LINK">Web Link</option>
                    <option value="CUSTOM_WEBHOOK">Other Platform</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-foreground">Linked channel (optional)</label>
                  <select
                    value={postChannelId}
                    onChange={(e) => setPostChannelId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
                  >
                    <option value="">Manual paste (no channel)</option>
                    {data.channels.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.name} ({platformLabel(ch.platform)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Raw job post text *</label>
                <textarea
                  rows={6}
                  required
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste the exact Telegram or WhatsApp job post here…&#10;Example:&#10;Role: Senior Accountant&#10;Company: Meridian Logistics&#10;Location: Victoria Island, Lagos (Onsite)&#10;Salary: ₦450,000/month&#10;Requirements:&#10;- ICAN certified&#10;- 4+ years experience"
                  className="mt-1 w-full rounded-2xl border border-border bg-background p-3.5 text-sm leading-6 outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-foreground">Original post URL (optional)</label>
                <input
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://t.me/channel/1234"
                  className="mt-1 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-brand"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handlePreview()}
                  disabled={previewing}
                  className="btn-secondary inline-flex items-center gap-2 text-xs"
                >
                  {previewing ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  Parse &amp; Safety Check
                </button>
                <button
                  type="submit"
                  disabled={ingesting}
                  className="btn-primary inline-flex items-center gap-2 text-xs"
                >
                  {ingesting ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Layers className="h-3.5 w-3.5" />}
                  Submit to Verification Queue
                </button>
              </div>
            </form>

            {/* Live Parsed Preview */}
            {preview ? (
              <div
                className={`mt-5 rounded-2xl border p-4 ${
                  preview.isScamRejected
                    ? 'border-rose-500/40 bg-rose-500/10'
                    : 'border-emerald-500/35 bg-emerald-500/5'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                    {preview.isScamRejected ? (
                      <ShieldAlert className="h-4 w-4 text-rose-500" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-[#9dff6b]" />
                    )}
                    Safety Score: {preview.safetyScore}/100
                  </span>
                  <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    {preview.workArrangement} · {preview.employmentType}
                  </span>
                </div>
                <p className="mt-2 font-display text-lg text-foreground">{preview.title}</p>
                <p className="text-xs text-muted">
                  {preview.company} · {preview.location} {preview.salary ? `· ${preview.salary}` : ''}
                </p>
                {preview.safetyFlags.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-amber-700 dark:text-amber-300">
                    {preview.safetyFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-1.5">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
                    Clean listing — no applicant-fee or scam signals detected.
                  </p>
                )}
              </div>
            ) : null}
          </div>

          {/* Connected Channels & Bot Webhooks */}
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-surface-elevated p-6 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Webhook className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">Connect a Channel Bridge</h2>
                  <p className="text-xs text-muted">Generate a live Telegram, WhatsApp, or Universal Webhook.</p>
                </div>
              </div>

              <form onSubmit={handleAddChannel} className="mt-4 space-y-3">
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as ChannelBridgePlatform)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value="TELEGRAM">Telegram Bot / Channel</option>
                  <option value="WHATSAPP">WhatsApp Business Cloud API</option>
                  <option value="CUSTOM_WEBHOOK">Universal Webhook (Zapier / Make / n8n / X)</option>
                </select>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Channel name (e.g. Abuja Tech Jobs)"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-brand"
                />
                <input
                  required
                  value={newHandle}
                  onChange={(e) => setNewHandle(e.target.value)}
                  placeholder="@channelhandle or URL"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-brand"
                />
                <button
                  type="submit"
                  disabled={addingChannel}
                  className="btn-primary inline-flex w-full items-center justify-center gap-2 text-xs"
                >
                  {addingChannel ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                  Connect Channel &amp; Generate Webhook
                </button>
              </form>
            </div>

            {/* List of Connected Channels */}
            <div className="space-y-3">
              {data.channels.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted">
                  No channels connected yet. Add your Telegram, WhatsApp, or custom channel above.
                </div>
              ) : (
                data.channels.map((ch) => {
                  const url = webhookUrlFor(ch.platform, ch.webhookSecret);
                  return (
                    <div key={ch.id} className="rounded-2xl border border-border bg-surface-elevated p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand uppercase">
                              {platformLabel(ch.platform)}
                            </span>
                            <span className="text-sm font-bold text-foreground">{ch.name}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-muted">
                            {ch.handleOrUrl} · {ch.totalImported} bridged
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await partnersApi.deleteChannel(ch.id);
                            await load();
                          }}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-danger/10 hover:text-danger"
                          title="Remove channel"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 rounded-xl border border-border bg-background p-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                            Webhook Endpoint
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(ch.id, url)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand"
                          >
                            {copiedId === ch.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            {copiedId === ch.id ? 'Copied' : 'Copy URL'}
                          </button>
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-foreground">{url}</p>
                        {ch.platform === 'WHATSAPP' ? (
                          <p className="mt-1.5 font-mono text-[10px] text-muted">
                            Verify token: <span className="text-foreground">{ch.verifyToken}</span>
                          </p>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* TAB 2: Submissions & Verification Queue */}
      {tab === 'submissions' ? (
        <div className="space-y-3">
          {data.submissions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted">
              No bridged posts yet. Paste a Telegram or WhatsApp post in the Bridge Studio to get started.
            </div>
          ) : (
            data.submissions.map((sub) => {
              const pill = statusPill(sub.status);
              return (
                <div key={sub.id} className="rounded-2xl border border-border bg-surface-elevated p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pill.cls}`}>
                          {pill.label}
                        </span>
                        <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
                          {platformLabel(sub.platform)}
                        </span>
                        <span className="text-xs font-semibold text-foreground">
                          Safety {sub.safetyScore}/100
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg text-foreground">{sub.parsedTitle}</h3>
                      <p className="text-xs text-muted">
                        {sub.parsedCompany} · {sub.parsedLocation} {sub.parsedSalary ? `· ${sub.parsedSalary}` : ''}
                      </p>
                    </div>

                    {data.isStaff && sub.status === 'PENDING_REVIEW' ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === sub.id}
                          onClick={() => void handleReviewSubmission(sub.id, 'PUBLISH')}
                          className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve &amp; Publish
                        </button>
                        <button
                          type="button"
                          disabled={busyId === sub.id}
                          onClick={() => void handleReviewSubmission(sub.id, 'REJECT_SCAM')}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {sub.safetyFlags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {sub.safetyFlags.map((f) => (
                        <span
                          key={f}
                          className="rounded-lg bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-800 dark:text-amber-300"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      ) : null}

      {/* TAB 3: Scoped Applicants Pipeline */}
      {tab === 'applicants' ? (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface-elevated">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">Scoped Applicants to Your Listings</h2>
              <p className="text-xs text-muted">
                CVs &amp; coarse hiring progress only. Dealo-sourced pools and internal recruiter notes remain protected.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand">
              <Users className="h-3.5 w-3.5" />
              {data.scopedApplicants.length} applicants
            </span>
          </div>

          {data.scopedApplicants.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted">
              No applicants yet. Once your bridged jobs go live, every 1-tap Dealo CV application appears here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Candidate</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Location</th>
                    <th className="px-5 py-3">CV</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.scopedApplicants.map((app) => (
                    <tr key={app.id} className="hover:bg-surface/40">
                      <td className="px-5 py-3.5 font-semibold text-foreground">{app.candidateName}</td>
                      <td className="px-5 py-3.5 text-muted">{app.jobTitle}</td>
                      <td className="px-5 py-3.5 text-muted">{app.location}</td>
                      <td className="px-5 py-3.5">
                        {app.hasCv ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <FileText className="h-3 w-3" />
                            CV Attached
                          </span>
                        ) : (
                          <span className="text-xs text-muted">Profile only</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-foreground">
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 4: Payout Ledger */}
      {tab === 'payouts' ? (
        <div className="overflow-hidden rounded-3xl border border-border bg-surface-elevated">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-foreground">Revenue-Share Payout Ledger</h2>
              <p className="text-xs text-muted">
                Every confirmed hire enters a 90-day replacement guarantee hold before monthly Paystack / bank settlement.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand">
              <Wallet className="h-3.5 w-3.5" />
              Current tier: {data.tier} ({data.sharePct}%)
            </span>
          </div>

          {data.payouts.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted">
              No placement payouts recorded yet. When an employer confirms a hire from your listing in Dealo ATS, your share appears here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface/60 text-xs uppercase text-muted">
                  <tr>
                    <th className="px-5 py-3">Candidate &amp; Role</th>
                    <th className="px-5 py-3">Employer Fee</th>
                    <th className="px-5 py-3">Your Share</th>
                    <th className="px-5 py-3">90-Day Hold Ends</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.payouts.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-foreground">{p.candidateName}</p>
                        <p className="text-xs text-muted">{p.roleTitle}</p>
                      </td>
                      <td className="px-5 py-3.5 text-muted">{formatNgn(p.employerFeeMinor)}</td>
                      <td className="px-5 py-3.5 font-bold text-brand">
                        {formatNgn(p.partnerAmountMinor)} ({p.partnerSharePct}%)
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(p.holdEndsAt).toLocaleDateString('en-NG')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-foreground">
                          {p.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 5: Staff Partner Applications Review */}
      {tab === 'applications' && data.isStaff ? (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-10 text-center text-sm text-muted">
              No partner applications yet.
            </div>
          ) : (
            applications.map((app) => (
              <div key={app.id} className="rounded-2xl border border-border bg-surface-elevated p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                        {app.status}
                      </span>
                      <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
                        {platformLabel(app.platform)}
                      </span>
                      <span className="text-xs text-muted">{app.tier}</span>
                    </div>
                    <h3 className="mt-2 font-display text-lg text-foreground">
                      {app.fullName} {app.businessName ? `· ${app.businessName}` : ''}
                    </h3>
                    <p className="text-xs text-muted">
                      {app.email} · {app.phone} · Channel: <span className="text-foreground">{app.channelName}</span> ({app.channelUrl})
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      KYC: {app.idType} ({app.idNumber})
                      {app.bankName ? ` · Bank: ${app.bankName} — ${app.accountNumber} (${app.accountName})` : ' · Bank: not added yet'}
                    </p>
                    {app.reviewNotes ? (
                      <p className="mt-2 whitespace-pre-wrap rounded-xl border border-border bg-surface/60 px-3 py-2 font-mono text-[11px] text-foreground">
                        {app.reviewNotes}
                      </p>
                    ) : null}
                  </div>

                  {app.status === 'PENDING' ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleVerifyKyc(app.id)}
                        className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-brand" />
                        Verify {app.idType}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleReviewApp(app.id, 'APPROVED', 'STARTER')}
                        className="btn-primary px-3.5 py-2 text-xs"
                      >
                        Approve (15% Starter)
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleReviewApp(app.id, 'APPROVED', 'GROWTH')}
                        className="btn-secondary px-3.5 py-2 text-xs"
                      >
                        Approve (25% Growth)
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => void handleReviewApp(app.id, 'REJECTED')}
                        className="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
                      >
                        Reject
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
