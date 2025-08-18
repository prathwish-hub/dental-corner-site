
'use client';

import type { UserRole } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, Clock, CheckCircle, ArrowRight, UserCheck } from 'lucide-react';
import { format } from 'date-fns';

interface DashboardStatsProps {
  stats: {
    visitsToday: number;
    visitsThisMonth: number;
    netPromoterScore: number;
    totalReceptionists: number;
  };
  userRole?: UserRole;
}

export function DashboardStats({ stats, userRole }: DashboardStatsProps) {
  const statCards = [
    {
      title: 'Visits Today',
      value: stats.visitsToday,
      icon: Calendar,
      role: ['admin', 'receptionist'],
      footer: format(new Date(), "PPP"),
    },
    {
      title: 'Visits This Month',
      value: stats.visitsThisMonth,
      icon: Clock,
      role: ['admin', 'receptionist'],
      footer: `In ${format(new Date(), "MMMM")}`,
    },
    {
      title: 'Net Promoter Score',
      value: stats.netPromoterScore.toFixed(1),
      icon: CheckCircle,
      role: ['admin', 'receptionist'],
      footer: "This month",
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
        .filter((card) => userRole && card.role.includes(userRole))
        .map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">{card.footer}</p>
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
