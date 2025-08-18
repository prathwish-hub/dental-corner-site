
'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/components/auth/auth-provider';
import type { Appointment } from '@/lib/types';
import { DashboardStats } from '@/components/dashboard/dashboard-stats';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UpcomingVisits } from '@/components/dashboard/upcoming-visits';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { isSameDay, isSameMonth, format, subMonths, getYear, getMonth } from 'date-fns';

const chartConfig = {
  visits: {
    label: "Visits",
    color: "hsl(var(--primary))",
  },
}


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
  
  const stats = useMemo(() => {
    const today = new Date();
    const visitsToday = appointments.filter(a => {
        const apptDate = a.preferredDate instanceof Timestamp ? a.preferredDate.toDate() : new Date(a.preferredDate);
        return isSameDay(apptDate, today);
    }).length;

    const visitsThisMonth = appointments.filter(a => {
        const apptDate = a.preferredDate instanceof Timestamp ? a.preferredDate.toDate() : new Date(a.preferredDate);
        return isSameMonth(apptDate, today);
    }).length;
      
    return {
      visitsToday,
      visitsThisMonth,
      netPromoterScore: 9.2, // Placeholder
      totalReceptionists: receptionistsCount,
    }
  }, [appointments, receptionistsCount]);

  const monthlyVisitData = useMemo(() => {
    const monthCounts: { [key: string]: number } = {};
    const today = new Date();

    // Initialize the last 12 months
    for (let i = 11; i >= 0; i--) {
        const d = subMonths(today, i);
        const monthKey = format(d, 'yyyy-MM');
        monthCounts[monthKey] = 0;
    }

    // Count appointments
    appointments.forEach(a => {
        const apptDate = a.preferredDate instanceof Timestamp ? a.preferredDate.toDate() : new Date(a.preferredDate);
        const monthKey = format(apptDate, 'yyyy-MM');
        if (monthKey in monthCounts) {
            monthCounts[monthKey]++;
        }
    });

    // Format for chart
    return Object.entries(monthCounts).map(([key, value]) => ({
        month: format(new Date(key), 'MMM'),
        visits: value,
    }));
  }, [appointments]);


  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter(a => ['pending', 'confirmed'].includes(a.status))
      .sort((a, b) => {
        const dateA = a.preferredDate instanceof Timestamp ? a.preferredDate.toMillis() : new Date(a.preferredDate).getTime();
        const dateB = b.preferredDate instanceof Timestamp ? b.preferredDate.toMillis() : new Date(b.preferredDate).getTime();
        return dateA - dateB;
      })
      .slice(0, 7);
  }, [appointments]);

  if (authLoading || loadingData) {
    return (
      <div className="space-y-6 p-6">
        <div className="space-y-2">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Skeleton className="h-80 rounded-lg" />
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-96 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Good morning, Dr. {userData?.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here's a summary of your clinic's activity.</p>
        </div>

        <DashboardStats stats={stats} userRole={userData?.role} />

        <Card>
          <CardHeader>
            <CardTitle>Monthly Visit Trends</CardTitle>
            <CardDescription>Showing visit data for the last 12 months.</CardDescription>
          </CardHeader>
          <CardContent>
             <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <AreaChart
                    accessibilityLayer
                    data={monthlyVisitData}
                    margin={{
                        left: -20,
                        right: 12,
                        top: 10,
                    }}
                    >
                    <CartesianGrid vertical={false} strokeDasharray="4 4" />
                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                    />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                    />
                     <defs>
                        <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
                        <stop
                            offset="5%"
                            stopColor="var(--color-visits)"
                            stopOpacity={0.8}
                        />
                        <stop
                            offset="95%"
                            stopColor="var(--color-visits)"
                            stopOpacity={0.1}
                        />
                        </linearGradient>
                    </defs>
                    <Area
                        dataKey="visits"
                        type="natural"
                        fill="url(#fillVisits)"
                        stroke="var(--color-visits)"
                        stackId="a"
                    />
                </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <UpcomingVisits appointments={upcomingAppointments} />
      </div>
    </div>
  );
}
