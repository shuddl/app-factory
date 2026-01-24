'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PreviewList } from '@/components/features/previews';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle, AlertTriangle, Smartphone, Loader2 } from 'lucide-react';

interface VisualReviewGateProps {
  gate: {
    id: string;
    gate_name: string;
    checklist: Array<{
      id: string;
      item: string;
      required: boolean;
      category?: string;
    }>;
    status: string;
  };
  projectId: string;
  screens: Array<{
    id: string;
    name: string;
  }>;
  onResolved: () => void;
}

interface ScreenFeedback {
  screenId: string;
  screenName: string;
  issues: Array<{
    description: string;
    severity: 'critical' | 'major' | 'minor' | 'cosmetic';
  }>;
  approved: boolean;
}

export function VisualReviewGate({
  gate,
  projectId,
  screens,
  onResolved,
}: VisualReviewGateProps) {
  const [checklistResponses, setChecklistResponses] = useState<Record<string, boolean>>({});
  const [screenFeedback, setScreenFeedback] = useState<ScreenFeedback[]>(
    screens.map(s => ({ screenId: s.id, screenName: s.name, issues: [], approved: false }))
  );
  const [overallNotes, setOverallNotes] = useState('');
  const [newIssue, setNewIssue] = useState({ screenId: '', description: '', severity: 'major' as 'critical' | 'major' | 'minor' | 'cosmetic' });
  const { toast } = useToast();

  const resolveGate = useMutation({
    mutationFn: async (passed: boolean) => {
      const response = await fetch(`/api/gates/${gate.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passed,
          notes: overallNotes,
          responses: gate.checklist.map(item => ({
            check_id: item.id,
            passed: checklistResponses[item.id] || false,
            notes: null,
          })),
          screenFeedback,
        }),
      });

      if (!response.ok) throw new Error('Failed to resolve gate');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Review Submitted',
        description: 'Your visual review has been recorded.',
      });
      onResolved();
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to submit review. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const allRequiredChecked = gate.checklist
    .filter(item => item.required)
    .every(item => checklistResponses[item.id]);

  const hasCriticalIssues = screenFeedback.some(
    sf => sf.issues.some(i => i.severity === 'critical')
  );

  const allScreensReviewed = screenFeedback.every(sf => sf.approved || sf.issues.length > 0);

  const addIssue = () => {
    if (!newIssue.screenId || !newIssue.description) return;

    setScreenFeedback(prev => prev.map(sf => {
      if (sf.screenId === newIssue.screenId) {
        return {
          ...sf,
          issues: [...sf.issues, { description: newIssue.description, severity: newIssue.severity }],
        };
      }
      return sf;
    }));

    setNewIssue({ screenId: '', description: '', severity: 'major' });
  };

  const toggleScreenApproval = (screenId: string) => {
    setScreenFeedback(prev => prev.map(sf => {
      if (sf.screenId === screenId) {
        return { ...sf, approved: !sf.approved };
      }
      return sf;
    }));
  };

  const canApprove = allRequiredChecked && allScreensReviewed && !hasCriticalIssues;

  return (
    <div className="space-y-6">
      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Preview Your App
          </CardTitle>
          <CardDescription>
            Scan the QR code with your phone to view the app in Expo Go
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PreviewList projectId={projectId} activeOnly />
        </CardContent>
      </Card>

      {/* Screen Review Section */}
      <Card>
        <CardHeader>
          <CardTitle>Screen-by-Screen Review</CardTitle>
          <CardDescription>
            Review each screen and mark as approved or note any issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {screenFeedback.map(sf => (
            <div key={sf.screenId} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{sf.screenName}</span>
                <div className="flex items-center gap-2">
                  {sf.issues.length > 0 && (
                    <Badge variant="destructive">
                      {sf.issues.length} issue(s)
                    </Badge>
                  )}
                  <Button
                    variant={sf.approved ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleScreenApproval(sf.screenId)}
                    disabled={sf.issues.some(i => i.severity === 'critical')}
                  >
                    {sf.approved ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Approved
                      </>
                    ) : (
                      'Approve Screen'
                    )}
                  </Button>
                </div>
              </div>

              {sf.issues.length > 0 && (
                <div className="space-y-2 mt-2">
                  {sf.issues.map((issue, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      {issue.severity === 'critical' ? (
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                      )}
                      <span>{issue.description}</span>
                      <Badge variant="outline" className="ml-auto">
                        {issue.severity}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Add Issue Form */}
          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-2">Report an Issue</h4>
            <div className="flex flex-wrap gap-2">
              <Select value={newIssue.screenId} onValueChange={(v) => setNewIssue(prev => ({ ...prev, screenId: v }))}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select screen" />
                </SelectTrigger>
                <SelectContent>
                  {screens.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={newIssue.severity} onValueChange={(v) => setNewIssue(prev => ({ ...prev, severity: v as 'critical' | 'major' | 'minor' | 'cosmetic' }))}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                  <SelectItem value="minor">Minor</SelectItem>
                  <SelectItem value="cosmetic">Cosmetic</SelectItem>
                </SelectContent>
              </Select>

              <Textarea
                placeholder="Describe the issue..."
                value={newIssue.description}
                onChange={(e) => setNewIssue(prev => ({ ...prev, description: e.target.value }))}
                className="flex-1 min-w-[200px]"
                rows={1}
              />

              <Button onClick={addIssue} disabled={!newIssue.screenId || !newIssue.description}>
                Add Issue
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Checklist Section */}
      <Card>
        <CardHeader>
          <CardTitle>Review Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {gate.checklist.map(item => (
            <div key={item.id} className="flex items-center gap-3">
              <Checkbox
                id={item.id}
                checked={checklistResponses[item.id] || false}
                onCheckedChange={(checked: boolean) =>
                  setChecklistResponses(prev => ({ ...prev, [item.id]: !!checked }))
                }
              />
              <Label htmlFor={item.id} className="flex-1">
                {item.item}
                {item.required && <span className="text-red-500 ml-1">*</span>}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Overall Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Any additional feedback or comments..."
            value={overallNotes}
            onChange={(e) => setOverallNotes(e.target.value)}
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {hasCriticalIssues && (
          <p className="text-red-500 text-sm self-center">
            Cannot approve with critical issues. Developer must fix them first.
          </p>
        )}

        <Button
          variant="destructive"
          onClick={() => resolveGate.mutate(false)}
          disabled={resolveGate.isPending}
        >
          {resolveGate.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Request Revisions
        </Button>

        <Button
          onClick={() => resolveGate.mutate(true)}
          disabled={!canApprove || resolveGate.isPending}
        >
          {resolveGate.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Approve Build
        </Button>
      </div>
    </div>
  );
}