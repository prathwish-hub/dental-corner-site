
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
  SidebarMenuBadge,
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
import { Home, Calendar, Users, Settings, LifeBuoy, LogOut, LoaderCircle, Bell } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { NotificationDialog } from '@/components/notifications/notification-dialog';

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
      <path d="M2 17L12 22L22 17L12 12L2 17Z" fill="currentColor" fillOpacity="0.6"/>
      <path d="M2 12L12 17L22 12L12 7L2 12Z" fill="currentColor" fillOpacity="0.3"/>
    </svg>
);


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, userData, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [pendingAppointmentsCount, setPendingAppointmentsCount] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if (userData?.role === 'admin' || userData?.role === 'receptionist') {
      const q = query(collection(db, 'appointments'), where('status', '==', 'pending'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setPendingAppointmentsCount(snapshot.size);
      });
      return () => unsubscribe();
    }
  }, [userData]);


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
      icon: Home,
      label: 'Dashboard',
      roles: ['admin', 'receptionist'],
    },
    {
      href: '/appointments',
      icon: Calendar,
      label: 'Appointments',
      roles: ['admin', 'receptionist'],
    },
    { href: '/receptionists', icon: Users, label: 'Receptionists', roles: ['admin'] },
    { href: '/profile', icon: Settings, label: 'Settings', roles: ['admin', 'receptionist'] },
  ];

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" className="bg-card border-r">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary">
              <LogoIcon className="h-5 w-5 text-primary" />
            </div>
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">DentalCorner</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems
              .filter((item) => item.roles.includes(userData.role))
              .map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} passHref>
                    <SidebarMenuButton 
                        isActive={pathname.startsWith(item.href.split('?')[0])} 
                        tooltip={item.label}
                        className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="flex-col items-start gap-4">
            <div className="w-full p-2 space-y-2 border-t">
                <NotificationDialog>
                  <SidebarMenuButton tooltip="Notifications" className="w-full justify-start">
                    <Bell className="h-5 w-5" />
                    <span className="group-data-[collapsible=icon]:hidden">Notifications</span>
                    {pendingAppointmentsCount > 0 && <SidebarMenuBadge>{pendingAppointmentsCount}</SidebarMenuBadge>}
                  </SidebarMenuButton>
                </NotificationDialog>
            </div>
           <div className="flex items-center gap-2 p-2 w-full border-t">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start items-center gap-2">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src="https://placehold.co/40x40.png" data-ai-hint="person avatar" />
                            <AvatarFallback>
                                {userData.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left group-data-[collapsible=icon]:hidden">
                            <p className="text-sm font-medium leading-none">{userData.name}</p>
                            <p className="text-xs leading-none text-muted-foreground">{userData.email}</p>
                        </div>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="start" className="w-56">
                    <DropdownMenuLabel>{userData.name}</DropdownMenuLabel>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem asChild>
                        <Link href="/profile">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>Support</DropdownMenuItem>
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem onClick={signOut}>
                        Log out
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
           </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-card px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="lg:hidden" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <h1 className="text-xl font-semibold">Dental Corner</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="relative h-8 w-8 rounded-full" onClick={signOut}>
                  <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-secondary/20 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
