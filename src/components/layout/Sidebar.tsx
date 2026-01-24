'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import {
  Menu,
  Home,
  FolderOpen,
  Plus,
  Settings,
  CheckCircle,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import type { User } from '@/types'
import { useAuth } from '@/hooks/useAuth'

interface SidebarProps {
  user: User
}

const clientNavItems = [
  { href: '/dashboard/client', label: 'Dashboard', icon: Home },
  { href: '/dashboard/client/projects', label: 'My Projects', icon: FolderOpen },
  { href: '/dashboard/client/new', label: 'Start New Project', icon: Plus },
  { href: '/dashboard/client/settings', label: 'Settings', icon: Settings },
]

const developerNavItems = [
  { href: '/dashboard/developer', label: 'Dashboard', icon: Home },
  { href: '/dashboard/developer/available', label: 'Available Projects', icon: FolderOpen },
  { href: '/dashboard/developer/builds', label: 'My Builds', icon: CheckCircle },
  { href: '/dashboard/developer/completed', label: 'Completed', icon: CheckCircle },
  { href: '/dashboard/developer/settings', label: 'Settings', icon: Settings },
]

interface SidebarContentProps {
  user: User
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
  pathname: string
  signOut: () => void
  navItems: typeof clientNavItems
}

function SidebarContent({ user, collapsed, setCollapsed, pathname, signOut, navItems }: SidebarContentProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">AF</span>
          </div>
          {!collapsed && (
            <span className="font-semibold text-lg">App Factory</span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  collapsed && "px-2",
                  isActive && "bg-blue-50 text-blue-700 hover:bg-blue-100"
                )}
              >
                <Icon className="h-4 w-4 mr-2" />
                {!collapsed && item.label}
              </Button>
            </Link>
          )
        })}
      </nav>

      {/* User Menu */}
      <div className="p-4 border-t">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start p-2">
              <Avatar className="h-8 w-8 mr-3">
                <AvatarImage src={user.avatar_url || ''} />
                <AvatarFallback>
                  {user.full_name?.split(' ').map(n => n[0]).join('') || user.email[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium">{user.full_name || 'User'}</span>
                  <span className="text-xs text-gray-500 capitalize">{user.role}</span>
                </div>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => signOut()}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export function Sidebar({ user }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { signOut } = useAuth()

  const navItems = user.role === 'client' ? clientNavItems : developerNavItems

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={cn(
        "hidden md:flex flex-col bg-white border-r transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}>
        <SidebarContent
          user={user}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          pathname={pathname}
          signOut={signOut}
          navItems={navItems}
        />
      </div>

      {/* Mobile Sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="md:hidden fixed top-4 left-4 z-50">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent
            user={user}
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            pathname={pathname}
            signOut={signOut}
            navItems={navItems}
          />
        </SheetContent>
      </Sheet>
    </>
  )
}