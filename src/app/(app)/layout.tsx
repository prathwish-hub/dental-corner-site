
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
        <path d="M22 4C12.059 4 4 12.059 4 22C4 31.941 12.059 40 22 40C31.941 40 40 31.941 40 22C40 12.059 31.941 4 22 4Z" fill="#1E40AF"></path>
        <path d="M22.0002 14.1816C24.7172 14.1816 26.9242 16.3886 26.9242 19.1056C26.9242 21.8226 24.7172 24.0296 22.0002 24.0296C19.2832 24.0296 17.0762 21.8226 17.0762 19.1056C17.0762 16.3886 19.2832 14.1816 22.0002 14.1816Z" fill="white"></path>
        <path d="M29.8182 25.0455C29.8182 28.9325 26.6502 32.0995 22.7632 32.0995C20.6692 32.0995 18.7842 31.2055 17.4552 29.8765C17.2362 29.6565 17.2362 29.3085 17.4552 29.0885L17.9022 28.6415C18.1222 28.4215 18.4702 28.4215 18.6902 28.6415C19.5842 29.5355 20.7812 30.1495 22.1212 30.1495C25.4322 30.1495 28.0912 27.4905 28.0912 24.1815V23.5185C27.0502 24.5585 25.6102 25.2215 24.0272 25.2215C20.2862 25.2215 17.2362 22.1715 17.2362 18.4305C17.2362 14.6895 20.2862 11.6395 24.0272 11.6395C25.6102 11.6395 27.0502 12.3025 28.0912 13.3425V12.6795C28.0912 9.3705 25.4322 6.7115 22.1212 6.7115C20.7812 6.7115 19.5842 7.3255 18.6902 8.2195C18.4702 8.4395 18.1222 8.4395 17.9022 8.2195L17.4552 7.7725C17.2362 7.5525 17.2362 7.2045 17.4552 6.9845C18.7842 5.6555 20.6692 4.7615 22.7632 4.7615C26.6502 4.7615 29.8182 7.9295 29.8182 11.8185V25.0455Z" fill="white"></path>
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
            <div className="flex h-8 w-8 items-center justify-center rounded-lg">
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
