
'use client';

import type { UserRole } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Clock, CheckCircle } from 'lucide-react';

interface DashboardStatsProps {
  stats: {
    totalAppointments: number;
    pendingCount: number;
    confirmedCount: number;
    totalReceptionists: number;
  };
  userRole?: UserRole;
}

export function DashboardStats({ stats, userRole }: DashboardStatsProps) {
  const statCards = [
    {
      title: 'Total Appointments',
      value: stats.totalAppointments,
      icon: Calendar,
      role: ['admin', 'receptionist'],
    },
    {
      title: 'Pending',
      value: stats.pendingCount,
      icon: Clock,
      role: ['admin', 'receptionist'],
    },
    {
      title: 'Confirmed',
      value: stats.confirmedCount,
      icon: CheckCircle,
      role: ['admin', 'receptionist'],
    },
    {
      title: 'Total Receptionists',
      value: stats.totalReceptionists,
      icon: Users,
      role: ['admin'],
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards
        .filter((card) => userRole && card.role.includes(userRole))
        .map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
