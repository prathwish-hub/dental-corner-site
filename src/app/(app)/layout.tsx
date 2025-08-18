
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
import { Home, Calendar, Users, Settings, LifeBuoy, LogOut, LoaderCircle, UserCircle } from 'lucide-react';
import React from 'react';

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M7 12L12 2L17 12H7Z" fill="currentColor"/>
        <path d="M12 22L7 12H17L12 22Z" fill="currentColor" fillOpacity="0.5"/>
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
      <Sidebar collapsible="icon" className="bg-sidebar">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20 text-primary">
              <LogoIcon className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg font-headline group-data-[collapsible=icon]:hidden">doc.track</span>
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
                        isActive={pathname === item.href} 
                        tooltip={item.label}
                        className="data-[active=true]:bg-primary/20 data-[active=true]:text-primary"
                    >
                      <item.icon />
                      <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="flex-col items-start gap-4">
           <div className="w-full group-data-[collapsible=icon]:hidden px-2">
             <div className="p-3 rounded-lg bg-secondary/50">
                <h4 className="font-semibold">Need help?</h4>
                <p className="text-sm text-muted-foreground">Check our documentation.</p>
                <Button variant="ghost" size="sm" className="-ml-2 mt-2">Documentation</Button>
             </div>
           </div>
           <div className="flex items-center gap-2 p-2 w-full">
            <Avatar className="h-9 w-9">
              <AvatarImage src="https://placehold.co/40x40.png" data-ai-hint="person avatar" />
              <AvatarFallback>
                {userData.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
             <div className="flex-1 group-data-[collapsible=icon]:hidden">
                <p className="text-sm font-medium leading-none">{userData.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{userData.email}</p>
             </div>
             <Button variant="ghost" size="icon" className="h-8 w-8 group-data-[collapsible=icon]:hidden" onClick={signOut}>
                <LogOut className="h-4 w-4" />
             </Button>
           </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-card px-4 lg:justify-end">
          <SidebarTrigger className="lg:hidden" />
          <Button variant="ghost" className="relative h-8 w-8 rounded-full" onClick={signOut}>
                <LogOut className="h-4 w-4" />
          </Button>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
