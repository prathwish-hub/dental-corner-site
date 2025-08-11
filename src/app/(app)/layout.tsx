
'use client';

import { useAuth } from '@/components/auth/auth-provider';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { CalendarClock, Users, UserCircle, LogOut, LoaderCircle, LayoutDashboard } from 'lucide-react';
import React from 'react';

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" style={{stopColor: '#FFDD00', stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: '#FF9500', stopOpacity: 1}} />
            </radialGradient>
        </defs>
        <circle cx="22" cy="22" r="22" fill="url(#grad1)" />
        <path d="M26.939,12.991c-0.63,1.699-2.28,2.831-4.14,2.831c-1.861,0-3.51-1.132-4.14-2.831c-0.22-0.59,0.22-1.24,0.84-1.24h6.58C26.719,11.751,27.159,12.401,26.939,12.991z" fill="white" />
        <path d="M29,20c0,4.418-3.582,8-8,8s-8-3.582-8-8c0-2.085,0.793-3.97,2.086-5.414C16.923,12.749,19.333,12,21,12c2.085,0,4.07,1.063,5.914,2.586C28.207,16.03,29,17.915,29,20z M21,30c-5.523,0-10-4.477-10-10c0-2.761,1.119-5.238,2.929-7.071C15.253,11.597,17.918,10,21,10c3.63,0,6.79,1.938,8.071,4.929C29.881,14.762,31,17.239,31,20C31,25.523,26.523,30,21,30z" fill="white" />
        <path d="M19.16,11.04c-0.419-0.419-1.1-0.419-1.519,0l-1.78,1.78c-0.419,0.419-0.419,1.1,0,1.519l1.43,1.43c0.419,0.419,1.1,0.419,1.519,0l1.78-1.78c0.419-0.419,0.419-1.1,0-1.519L19.16,11.04z" fill="white" />
        <path d="M14.07,24.22c-0.48-0.64-0.32-1.6,0.32-2.08l6.08-4.56c0.64-0.48,1.6-0.32,2.08,0.32c0.48,0.64,0.32,1.6-0.32,2.08l-6.08,4.56C15.51,24.98,14.55,24.86,14.07,24.22z" fill="white"/>
        <path d="M24.22,14.07c-0.64-0.48-1.6-0.32-2.08,0.32l-4.56,6.08c-0.48,0.64-0.32,1.6,0.32,2.08c0.64,0.48,1.6,0.32,2.08-0.32l4.56-6.08C24.98,15.51,24.86,14.55,24.22,14.07z" fill="white"/>
    </svg>
);



export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, userData, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading || !user || !userData) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const navItems = [
    {
      href: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      roles: ['admin', 'receptionist'],
    },
    {
      href: '/appointments',
      icon: CalendarClock,
      label: 'Appointments',
      roles: ['admin', 'receptionist'],
    },
    { href: '/receptionists', icon: Users, label: 'Receptionists', roles: ['admin'] },
    { href: '/profile', icon: UserCircle, label: 'Profile', roles: ['admin', 'receptionist'] },
  ];

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
              <LogoIcon className="h-8 w-8" />
            </div>
            <span className="font-bold text-lg font-headline">Dental Corner</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems
              .filter((item) => item.roles.includes(userData.role))
              .map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} passHref>
                    <SidebarMenuButton isActive={pathname.startsWith(item.href) && (pathname === item.href || item.href === '/dashboard' || item.href !== '/')} tooltip={item.label}>
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Button variant="ghost" className="w-full justify-start gap-2 p-2 h-auto" onClick={signOut}>
            <LogOut className="h-4 w-4" />
            <span className="group-data-[collapsible=icon]:hidden">Logout</span>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-card px-4 lg:justify-end">
          <SidebarTrigger className="lg:hidden" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    <UserCircle className="h-6 w-6" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userData.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">{userData.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/profile')}>
                <UserCircle className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
