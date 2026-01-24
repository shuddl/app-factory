'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Build } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { Loader2, Apple, Smartphone, Hammer, ExternalLink } from 'lucide-react';

interface BuildManagerProps {
  projectId: string;
}

type Platform = 'ios' | 'android' | 'all';
type Profile = 'development' | 'preview' | 'production';

async function fetchBuilds(projectId: string) {
  const response = await fetch(`/api/builds?projectId=${projectId}`);
  if (!response.ok) throw new Error('Failed to fetch builds');
  return response.json();
}

export function BuildManager({ projectId }: BuildManagerProps) {
  const [platform, setPlatform] = useState<Platform>('all');
  const [profile, setProfile] = useState<Profile>('preview');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['builds', projectId],
    queryFn: () => fetchBuilds(projectId),
    refetchInterval: 10000, // Poll for status updates
  });

  const triggerBuild = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/builds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, platform, profile }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to trigger build');
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Build Started',
        description: `${data.builds.length} build(s) queued successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['builds', projectId] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Build Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finished': return 'bg-green-100 text-green-800';
      case 'in-progress': case 'in-queue': return 'bg-blue-100 text-blue-800';
      case 'errored': case 'canceled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (p: string) => {
    return p === 'ios' ? <Apple className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Build Trigger Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hammer className="h-5 w-5" />
            Trigger Build
          </CardTitle>
          <CardDescription>
            Build native iOS and Android binaries via EAS Build
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Platform</label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Both</SelectItem>
                  <SelectItem value="ios">iOS</SelectItem>
                  <SelectItem value="android">Android</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Profile</label>
              <Select value={profile} onValueChange={(v) => setProfile(v as Profile)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="preview">Preview</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => triggerBuild.mutate()}
              disabled={triggerBuild.isPending}
            >
              {triggerBuild.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Start Build
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            {profile === 'production'
              ? 'Production builds are signed for App Store / Play Store submission.'
              : profile === 'preview'
              ? 'Preview builds can be installed directly on devices for testing.'
              : 'Development builds include dev tools and connect to local servers.'}
          </p>
        </CardContent>
      </Card>

      {/* Build History */}
      <Card>
        <CardHeader>
          <CardTitle>Build History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !data?.builds?.length ? (
            <p className="text-muted-foreground text-center py-8">
              No builds yet. Trigger your first build above.
            </p>
          ) : (
            <div className="space-y-4">
              {data.builds.map((build: Build) => (
                <div
                  key={build.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    {getPlatformIcon(build.platform)}
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {build.platform.toUpperCase()}
                        <Badge className={getStatusColor(build.eas_build_status || 'unknown')}>
                          {build.eas_build_status || 'Unknown'}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {build.build_version && `v${build.build_version} • `}
                        {formatDistanceToNow(new Date(build.created_at))} ago
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {build.eas_build_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={build.eas_build_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Download
                        </a>
                      </Button>
                    )}
                    {build.eas_build_logs_url && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={build.eas_build_logs_url} target="_blank" rel="noopener noreferrer">
                          Logs
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}