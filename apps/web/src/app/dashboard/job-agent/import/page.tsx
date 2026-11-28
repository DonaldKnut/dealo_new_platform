'use client';

import { ArrowLeft, ExternalLink, LoaderCircle, SearchCheck } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { jobAgentApi, type JobListingPreview } from '@/lib/job-agent-api';

export default function JobImportPreviewPage() {
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<JobListingPreview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setPreview(null);
    try {
      setPreview(await jobAgentApi.previewUrl(url.trim()));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not preview this job link.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <Link
        href="/dashboard/jobs"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to jobs
      </Link>

      <section className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary">
            <SearchCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Preview a job link</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Paste one public listing URL from a supported job site. We only preview job details
              allowed by that site&apos;s robots.txt. Nothing is saved and no application is sent.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Supported: Jobberman, Fuzu, HotNigerianJobs, MyJobMag, Indeed, Delon, Get A Job NG,
              and Wrkman.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="job-listing-url">
            Job listing URL
          </label>
          <input
            id="job-listing-url"
            type="url"
            required
            maxLength={2000}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.jobberman.com/listing/..."
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <SearchCheck className="h-4 w-4" />
            )}
            {loading ? 'Checking link…' : 'Preview job'}
          </button>
        </form>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        {preview ? (
          <article className="mt-6 rounded-2xl border border-border bg-background p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {preview.source}
                </p>
                <h2 className="mt-1 text-xl font-semibold">
                  {preview.title ?? 'Job title not found'}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {[preview.company, preview.location, preview.employmentType, preview.salary]
                    .filter(Boolean)
                    .join(' · ') || 'Some job details were not available.'}
                </p>
              </div>
              <a
                href={preview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
              >
                Open original
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            {preview.postedAt ? (
              <p className="mt-4 text-xs text-muted-foreground">Posted {preview.postedAt}</p>
            ) : null}
            {preview.description ? (
              <div className="mt-5 border-t border-border pt-5">
                <h3 className="text-sm font-semibold">Job description</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {preview.description}
                </p>
              </div>
            ) : (
              <p className="mt-5 border-t border-border pt-5 text-sm text-muted-foreground">
                A job description could not be extracted from this page.
              </p>
            )}
          </article>
        ) : null}
      </section>
    </main>
  );
}
