
'use client';

import type { UserRole } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Clock, CheckCircle, ArrowRight } from 'lucide-react';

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
      title: 'Visits Today',
      value: stats.totalAppointments,
      icon: Calendar,
      role: ['admin', 'receptionist'],
      footer: "8 / 17 today",
      percentage: "48%",
      isPrimary: true,
    },
    {
      title: 'Visits per month',
      value: stats.pendingCount,
      icon: Clock,
      role: ['admin', 'receptionist'],
      footer: "390 / 520 in July",
      percentage: "71%",
    },
    {
      title: 'Net Promoter SC',
      value: stats.confirmedCount,
      icon: CheckCircle,
      role: ['admin', 'receptionist'],
      footer: "~94% in July",
    },
    {
      title: 'Total Receptionists',
      value: stats.totalReceptionists,
      icon: Users,
      role: ['admin'],
      footer: "View all",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {statCards
        .filter((card) => {
            if (card.title === 'Total Receptionists') return false; // Hide this one for now
            return userRole && card.role.includes(userRole)
        })
        .map((card) => (
          <Card key={card.title} className={`${card.isPrimary ? 'bg-primary/90 text-primary-foreground' : 'bg-secondary/50'}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between">
                <div className="text-4xl font-bold">{card.footer}</div>
                {card.percentage && <div className="text-lg font-bold opacity-70">{card.percentage}</div>}
              </div>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
