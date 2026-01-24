'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, Loader2 } from 'lucide-react';

interface CreatePreviewButtonProps {
  projectId: string;
}

export function CreatePreviewButton({ projectId }: CreatePreviewButtonProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPreview = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/previews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, message }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create preview');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Preview Published',
        description: 'QR codes are ready for the client to scan.',
      });
      queryClient.invalidateQueries({ queryKey: ['previews', projectId] });
      setOpen(false);
      setMessage('');
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Create Preview',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Publish Preview
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish Preview</DialogTitle>
          <DialogDescription>
            This will publish an OTA update that the client can view instantly
            by scanning a QR code with Expo Go.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="message">Update Message (optional)</Label>
            <Input
              id="message"
              placeholder="e.g., Added login screen, fixed navigation"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => createPreview.mutate()}
            disabled={createPreview.isPending}
          >
            {createPreview.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}