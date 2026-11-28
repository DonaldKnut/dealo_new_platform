'use client';

import { Briefcase, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { CreateWorkspaceForm } from '@/components/ats/create-workspace-form';
import { JobEditorModal } from '@/components/ats/ats-job-editor';
import { AtsWorkspaceProvider, useAtsWorkspace } from '@/components/ats/ats-workspace';
import { FormModal } from '@/components/ui/form-modal';
import { useToast } from '@/components/ui/toast';

/**
 * Opens the ATS job composer in a modal from outside /dashboard/ats
 * (e.g. employer home). Bootstraps a workspace first when the partner has none.
 */
function PartnerCreateJobInner({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const { loading, workspaces, reload, select } = useAtsWorkspace();
  const needsWorkspace = !loading && workspaces.length === 0;

  if (!open) return null;

  if (loading) {
    return (
      <FormModal open onClose={onClose} size="md" icon={Briefcase} title="New job" description="Loading your hiring workspace…">
        <div className="flex min-h-[12rem] items-center justify-center text-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      </FormModal>
    );
  }

  if (needsWorkspace) {
    return (
      <FormModal
        open
        onClose={onClose}
        size="lg"
        icon={Briefcase}
        title="Set up your hiring workspace"
        description="Create a workspace once, then you can post jobs and collect applicants."
      >
        <CreateWorkspaceForm
          onCreated={async (id) => {
            await reload();
            select(id);
            toast.success('Workspace ready', 'Add your first job next.');
          }}
        />
      </FormModal>
    );
  }

  return (
    <JobEditorModal
      open
      onClose={onClose}
      onSaved={(job, published) => {
        onClose();
        toast.success(published ? 'Job published' : 'Draft saved', job.title);
        router.push(`/dashboard/ats/jobs/${job.id}`);
      }}
    />
  );
}

export function PartnerCreateJobModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <AtsWorkspaceProvider>
      <PartnerCreateJobInner open={open} onClose={onClose} />
    </AtsWorkspaceProvider>
  );
}

/** Button / control that opens the partner create-job modal. */
export function PartnerCreateJobButton({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      <PartnerCreateJobModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
