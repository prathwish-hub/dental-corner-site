
'use client';

import { useAuth } from '@/components/auth/auth-provider';
import { Button } from '@/components/ui/button';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, Calendar, Users, Settings, LogOut, LoaderCircle, Bell, PanelLeft, FileText } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { NotificationDialog } from '@/components/notifications/notification-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);


export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, userData, loading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [pendingAppointmentsCount, setPendingAppointmentsCount] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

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
    { href: '/reports', icon: FileText, label: 'Reports', roles: ['admin'] },
    { href: '/profile', icon: Settings, label: 'Settings', roles: ['admin', 'receptionist'] },
  ];

  return (
    <TooltipProvider>
    <div className="flex min-h-screen w-full bg-muted/40">
      <aside className={`hidden md:flex flex-col border-r bg-sidebar/80 text-sidebar-foreground backdrop-blur-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className={`flex h-16 items-center px-6 ${isSidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {isSidebarOpen && <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg"><LogoIcon className="h-6 w-6" />DentalCorner</Link>}
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="rounded-full hover:bg-sidebar-accent">
                <PanelLeft className="h-5 w-5" />
            </Button>
        </div>
        <nav className="flex flex-col items-center gap-4 px-4 sm:py-5 flex-1">
            {navItems.filter(item => item.roles.includes(userData.role)).map(item => (
                 <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                        <Link
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${pathname.startsWith(item.href) ? 'bg-primary/10 text-primary' : ''} ${isSidebarOpen ? 'w-full' : 'justify-center'}`}
                        >
                            <item.icon className="h-5 w-5" />
                            {isSidebarOpen && <span className="truncate">{item.label}</span>}
                        </Link>
                    </TooltipTrigger>
                    {!isSidebarOpen && <TooltipContent side="right">{item.label}</TooltipContent>}
                 </Tooltip>
            ))}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-4 p-4">
             <NotificationDialog>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" className={`relative rounded-lg ${isSidebarOpen ? 'w-full justify-start gap-3' : 'justify-center'}`}>
                            <Bell className="h-5 w-5" />
                            {isSidebarOpen && <span>Notifications</span>}
                            {pendingAppointmentsCount > 0 && <span className="absolute top-1 right-1 flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span></span>}
                        </Button>
                    </TooltipTrigger>
                    {!isSidebarOpen && <TooltipContent side="right">Notifications</TooltipContent>}
                </Tooltip>
             </NotificationDialog>
            <Link href="/profile" className={`flex items-center gap-3 ${isSidebarOpen ? 'w-full' : ''}`}>
                 <Avatar className="h-9 w-9">
                    <AvatarImage src="https://placehold.co/40x40.png" data-ai-hint="person avatar" />
                    <AvatarFallback>
                        {userData.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                </Avatar>
                {isSidebarOpen && (
                    <div className="flex-1 text-left truncate">
                        <p className="text-sm font-medium leading-none">{userData.name}</p>
                        <p className="text-xs leading-none text-muted-foreground/80">{userData.email}</p>
                    </div>
                )}
            </Link>
        </div>
      </aside>
      <div className="flex flex-col flex-1">
        <header className="flex h-14 items-center justify-between gap-4 border-b bg-background px-4 md:justify-end">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle sidebar</span>
          </Button>
          <h1 className="text-xl font-semibold flex-1 text-center">Dental Corner</h1>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={signOut}>
            <LogOut className="h-5 w-5" />
            <span className="sr-only">Logout</span>
          </Button>
        </header>
        <main className="flex-1 overflow-y-auto bg-muted/40 p-4 sm:p-6">{children}</main>
      </div>
    </div>
    </TooltipProvider>
  );
}
