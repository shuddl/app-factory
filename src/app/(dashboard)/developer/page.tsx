import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FolderOpen, CheckCircle, Clock } from 'lucide-react'
import Link from 'next/link'

export default async function DeveloperDashboard() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Get available projects (unassigned)
  const { data: availableProjects } = await supabase
    .from('projects')
    .select('*')
    .is('assigned_developer_id', null)
    .neq('status', 'completed')
    .neq('status', 'cancelled')
    .order('created_at', { ascending: false })
    .limit(3)

  // Get assigned projects
  const { data: assignedProjects } = await supabase
    .from('projects')
    .select('*')
    .eq('assigned_developer_id', user.id)
    .neq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(3)

  // Get completed projects
  const { data: completedProjects } = await supabase
    .from('projects')
    .select('*')
    .eq('assigned_developer_id', user.id)
    .eq('status', 'completed')
    .order('updated_at', { ascending: false })
    .limit(3)

  const stats = {
    available: availableProjects?.length || 0,
    active: assignedProjects?.length || 0,
    completed: completedProjects?.length || 0,
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Developer Dashboard</h2>
        <p className="text-green-100 mb-4">
          Build amazing applications and help bring ideas to life
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Projects</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.available}</div>
            <p className="text-xs text-muted-foreground">
              Ready to start building
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Builds</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
            <p className="text-xs text-muted-foreground">
              Currently working on
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
            <p className="text-xs text-muted-foreground">
              Successfully delivered
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Available Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Available Projects</CardTitle>
          <CardDescription>
            Projects ready for you to start building
          </CardDescription>
        </CardHeader>
        <CardContent>
          {availableProjects && availableProjects.length > 0 ? (
            <div className="space-y-4">
              {availableProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-medium">{project.name}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge variant="secondary">
                        {project.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {new Date(project.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <Link href={`/dashboard/developer/available/${project.id}`}>
                    <Button>
                      View Details
                    </Button>
                  </Link>
                </div>
              ))}
              <div className="text-center pt-4">
                <Link href="/dashboard/developer/available">
                  <Button variant="outline">
                    View All Available Projects
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <FolderOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No available projects</h3>
              <p className="mt-1 text-sm text-gray-500">
                Check back later for new projects to work on.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Builds */}
      {assignedProjects && assignedProjects.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Builds</CardTitle>
            <CardDescription>
              Projects you&apos;re currently working on
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {assignedProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-medium">{project.name}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{project.description}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge variant="default">
                        {project.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        Phase: {project.phase.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <Link href={`/dashboard/developer/builds/${project.id}`}>
                    <Button>
                      Continue Build
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}