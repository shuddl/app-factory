'use client';

import { useQuery } from '@tanstack/react-query';
import { PreviewCard } from './PreviewCard';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Preview } from '@/types';
import { QrCode } from 'lucide-react';

interface PreviewListProps {
  projectId: string;
  activeOnly?: boolean;
}

async function fetchPreviews(projectId: string, activeOnly: boolean) {
  const params = new URLSearchParams({ projectId });
  if (activeOnly) params.set('active', 'true');

  const response = await fetch(`/api/previews?${params}`);
  if (!response.ok) throw new Error('Failed to fetch previews');
  return response.json();
}

export function PreviewList({ projectId, activeOnly = true }: PreviewListProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['previews', projectId, activeOnly],
    queryFn: () => fetchPreviews(projectId, activeOnly),
    refetchInterval: 30000, // Refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-[400px]" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500">
        Failed to load previews. Please try again.
      </div>
    );
  }

  if (!data?.previews?.length) {
    return (
      <EmptyState
        icon={QrCode}
        title="No Previews Yet"
        description="When the developer publishes a preview, you'll be able to scan a QR code to view your app."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.previews.map((preview: Preview) => (
        <PreviewCard key={preview.id} preview={preview} />
      ))}
    </div>
  );
}