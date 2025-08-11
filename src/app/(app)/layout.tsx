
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { CalendarClock, Users, UserCircle, LogOut, LoaderCircle, LayoutDashboard } from 'lucide-react';
import React from 'react';

const ToothIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M9.36,1.92a4.4,4.4,0,0,1,5.28,0L17,3.46a2.2,2.2,0,0,1,1.5.21,2.2,2.2,0,0,1,.89,1.2l.33,1.28a2.2,2.2,0,0,0,1.59,1.59l1.28.33a2.2,2.2,0,0,1,1.2.89,2.2,2.2,0,0,1,.21,1.5l-.54,2.12a2.2,2.2,0,0,0,0,1.78l.54,2.12a2.2,2.2,0,0,1-.21,1.5,2.2,2.2,0,0,1-.89,1.2l-1.28.33a2.2,2.2,0,0,0-1.59,1.59l-.33,1.28a2.2,2.2,0,0,1-1.2.89,2.2,2.2,0,0,1-1.5.21l-2.36,1.54a4.4,4.4,0,0,1-5.28,0L7,20.54a2.2,2.2,0,0,1-1.5-.21,2.2,2.2,0,0,1-.89-1.2l-.33-1.28a2.2,2.2,0,0,0-1.59-1.59L1.41,16a2.2,2.2,0,0,1-1.2-.89,2.2,2.2,0,0,1-.21-1.5L.54,11.5a2.2,2.2,0,0,0,0-1.78L-.54,7.58a2.2,2.2,0,0,1,.21-1.5,2.2,2.2,0,0,1,.89-1.2l1.28-.33A2.2,2.2,0,0,0,3.47,3.36l.33-1.28a2.2,2.2,0,0,1,1.2-.89,2.2,2.2,0,0,1,1.5-.21Z" />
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

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('');
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary">
              <ToothIcon className="h-5 w-5" />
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
                  <AvatarImage src={`https://placehold.co/40x40.png`} alt={userData.name} />
                  <AvatarFallback>{getInitials(userData.name)}</AvatarFallback>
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
