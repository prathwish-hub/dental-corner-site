
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { Appointment } from '@/lib/types';
import { DashboardStats } from '@/components/dashboard/dashboard-stats';
import { RecentAppointments } from '@/components/dashboard/recent-appointments';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AddReceptionistDialog } from '@/components/receptionists/add-receptionist-dialog';
import { PlusCircle } from 'lucide-react';
import { isToday } from 'date-fns';

export default function DashboardPage() {
  const { userData, loading: authLoading } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [receptionistsCount, setReceptionistsCount] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!userData) return;

    const appointmentsQuery = query(collection(db, 'appointments'), orderBy('preferredDate', 'desc'));
    const appointmentsUnsubscribe = onSnapshot(appointmentsQuery, (snapshot) => {
      const appts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
      setAppointments(appts);
      if(loadingData) setLoadingData(false);
    }, () => {
        setLoadingData(false);
    });

    let receptionistsUnsubscribe: (() => void) | undefined;
    if (userData.role === 'admin') {
      const receptionistsQuery = query(collection(db, 'users'), where('role', '==', 'receptionist'));
      receptionistsUnsubscribe = onSnapshot(receptionistsQuery, (snapshot) => {
        setReceptionistsCount(snapshot.size);
      });
    }

    return () => {
      appointmentsUnsubscribe();
      if (receptionistsUnsubscribe) receptionistsUnsubscribe();
    };
  }, [userData, loadingData]);
  
  const stats = {
    totalAppointments: appointments.length,
    pendingCount: appointments.filter(a => a.status === 'pending').length,
    confirmedCount: appointments.filter(a => a.status === 'confirmed').length,
    totalReceptionists: receptionistsCount,
  };

  const todaysAppointments = appointments.filter(appointment => {
    const apptDate = appointment.preferredDate instanceof Timestamp 
      ? appointment.preferredDate.toDate() 
      : new Date(appointment.preferredDate);
    return isToday(apptDate);
  });

  if (authLoading || loadingData) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
        </div>
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-7">
            <div className="lg:col-span-4">
                <Skeleton className="h-96 rounded-lg" />
            </div>
            <div className="lg:col-span-3">
                 <Skeleton className="h-56 rounded-lg" />
            </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline">Welcome, {userData?.name}!</h1>
        <p className="text-muted-foreground">Here's a quick overview of your clinic's activity.</p>
       </div>

      <DashboardStats stats={stats} userRole={userData?.role} />

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-7">
        <div className="lg:col-span-4">
            <RecentAppointments appointments={todaysAppointments} />
        </div>
        <div className="lg:col-span-3">
            {userData?.role === 'admin' && (
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Perform common tasks with a single click.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AddReceptionistDialog>
                            <Button className="w-full">
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add New Receptionist
                            </Button>
                        </AddReceptionistDialog>
                    </CardContent>
                </Card>
            )}
             {userData?.role === 'receptionist' && (
                <Card className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-background">
                    <CardContent className="text-center p-6">
                         <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </div>
                        <h3 className="text-lg font-semibold font-headline">Manage with Ease</h3>
                        <p className="text-sm text-muted-foreground mt-2">
                           You can view and manage all appointments. Your role is set to Receptionist.
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
      </div>
    </div>
  );
}
