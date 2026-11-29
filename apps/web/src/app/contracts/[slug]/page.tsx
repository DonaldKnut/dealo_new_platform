import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CONTRACTS, getContractSpec } from '@/components/contracts/contract-data';
import { ContractPdfViewer } from '@/components/contracts/contract-pdf-viewer';

export function generateStaticParams() {
  return Object.keys(CONTRACTS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getContractSpec(slug);
  if (!spec) return { title: 'Contract not found' };
  return {
    title: `${spec.shortTitle} (PDF)`,
    description: spec.subtitle,
    alternates: { canonical: `/contracts/${spec.slug}` },
  };
}

export default async function ContractPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getContractSpec(slug);
  if (!spec) notFound();
  return <ContractPdfViewer spec={spec} />;
}
