'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BuildManager } from '@/components/features/builds';
import { PreviewList, CreatePreviewButton } from '@/components/features/previews';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function BuildWorkspace() {
  const params = useParams();
  const projectId = params.id as string;
  const [activeTab, setActiveTab] = useState('prompts');

  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/developer">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Build Workspace</h1>
            <p className="text-muted-foreground">
              Execute build prompts and manage previews for this project
            </p>
          </div>
        </div>
        <Badge variant="outline">Project {projectId}</Badge>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="prompts">Build Steps</TabsTrigger>
          <TabsTrigger value="preview">Preview & Deploy</TabsTrigger>
        </TabsList>

        <TabsContent value="prompts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Build Steps</CardTitle>
              <CardDescription>
                Execute the sequence of prompts to build your client application
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Build step execution interface will be implemented here.
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  This will include the prompt sequence viewer and step completion forms.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Preview & Deploy</h2>
              <p className="text-muted-foreground">
                Publish previews for client review or build production binaries
              </p>
            </div>
            <CreatePreviewButton projectId={projectId} />
          </div>

          {/* Active Previews */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Active Previews</h3>
            <PreviewList projectId={projectId} activeOnly />
          </div>

          {/* Build Manager */}
          <BuildManager projectId={projectId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}