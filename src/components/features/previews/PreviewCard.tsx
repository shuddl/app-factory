'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Monitor, Copy, Check, ExternalLink, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PreviewCardProps {
  preview: {
    id: string;
    preview_type: string;
    platform: string;
    expo_qr_code_url?: string;
    expo_update_url?: string;
    testflight_public_link?: string;
    eas_build_url?: string;
    eas_build_status?: string;
    build_version?: string;
    environment?: string;
    created_at: string;
    expires_at?: string;
    notes?: string;
  };
  showQR?: boolean;
}

export function PreviewCard({ preview, showQR = true }: PreviewCardProps) {
  const [copied, setCopied] = useState(false);

  const isExpired: boolean = !!(preview.expires_at && new Date(preview.expires_at) < new Date());
  const previewUrl = preview.expo_update_url || preview.testflight_public_link || preview.eas_build_url;

  const handleCopy = async () => {
    if (previewUrl) {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'finished': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'errored': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = () => {
    return preview.platform === 'ios' ? (
      <Smartphone className="h-4 w-4" />
    ) : (
      <Monitor className="h-4 w-4" />
    );
  };

  return (
    <Card className={isExpired ? 'opacity-60' : ''}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getPlatformIcon()}
            <CardTitle className="text-lg capitalize">
              {preview.platform} Preview
            </CardTitle>
          </div>
          <div className="flex gap-2">
            {preview.eas_build_status && (
              <Badge className={getStatusColor(preview.eas_build_status)}>
                {preview.eas_build_status}
              </Badge>
            )}
            <Badge variant="outline">{preview.environment || 'preview'}</Badge>
          </div>
        </div>
        <CardDescription className="flex items-center gap-2 text-sm">
          <Clock className="h-3 w-3" />
          Created {formatDistanceToNow(new Date(preview.created_at))} ago
          {isExpired && <span className="text-red-500">(Expired)</span>}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {showQR && preview.expo_qr_code_url && !isExpired && (
          <div className="flex flex-col items-center mb-4">
            <div className="bg-white p-4 rounded-lg border">
              <Image
                src={preview.expo_qr_code_url}
                alt="Scan to preview"
                width={200}
                height={200}
                className="rounded"
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Scan with {preview.platform === 'ios' ? 'iPhone Camera' : 'Expo Go'}
            </p>
          </div>
        )}

        {preview.build_version && (
          <p className="text-sm text-muted-foreground mb-2">
            Version: {preview.build_version}
          </p>
        )}

        {preview.notes && (
          <p className="text-sm text-muted-foreground mb-4">
            {preview.notes}
          </p>
        )}

        <div className="flex gap-2">
          {previewUrl && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={isExpired}
              >
                {copied ? (
                  <Check className="h-4 w-4 mr-1" />
                ) : (
                  <Copy className="h-4 w-4 mr-1" />
                )}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                asChild
                disabled={isExpired}
              >
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Open
                </a>
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}