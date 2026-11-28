'use client';

import { Suspense } from 'react';
import Link from 'next/link';

import { JobBoard } from '@/components/jobs/job-board';

export default function DashboardJobsPage() {
  return (
    <>
      <div className="mx-auto flex w-full max-w-7xl justify-end px-4 pt-5 sm:px-6">
        <Link
          href="/dashboard/job-agent/import"
          className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Preview a job link
        </Link>
      </div>
      <Suspense fallback={<div className="min-h-[40vh] animate-pulse rounded-[1.5rem] bg-surface" />}>
        <JobBoard variant="dashboard" />
      </Suspense>
    </>
  );
}
