
'use client';

import { useState } from 'react';
import type { Appointment } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { format, isToday, isTomorrow } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { ArrowRight, PlusCircle, User, CalendarDays } from 'lucide-react';
import { Badge } from '../ui/badge';
import { AddAppointmentDialog } from '../appointments/add-appointment-dialog';

const formatDateRelative = (date: Date) => {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'd MMM');
};

const DayPill = ({ date, selected, onClick }: { date: Date, selected: boolean, onClick: () => void }) => {
  return (
    <Button
      variant={selected ? 'default' : 'outline'}
      className="flex flex-col h-auto p-2.5 rounded-lg basis-1/7 shrink-0"
      onClick={onClick}
    >
      <span className="text-sm font-bold">{format(date, 'dd')}</span>
      <span className="text-xs text-muted-foreground">{format(date, 'EEE')}</span>
    </Button>
  );
};


export function UpcomingVisits({ appointments }: { appointments: Appointment[] }) {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const getDayPills = () => {
    const pills = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        pills.push(date);
    }
    return pills;
  };

  const filteredAppointments = appointments.filter(a => {
      const apptDate = a.preferredDate instanceof Timestamp ? a.preferredDate.toDate() : new Date(a.preferredDate);
      return format(apptDate, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
  });

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle>Upcoming Visits</CardTitle>
            <AddAppointmentDialog>
                <Button variant="outline" size="sm">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New visit
                </Button>
            </AddAppointmentDialog>
        </div>
        <CardDescription>You have {filteredAppointments.length} appointments for {format(selectedDate, 'MMMM do')}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto pb-2 -mb-2">
            <div className="flex justify-between items-center gap-2">
                {getDayPills().map(date => (
                    <DayPill 
                        key={date.toISOString()}
                        date={date}
                        selected={format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')}
                        onClick={() => setSelectedDate(date)}
                    />
                ))}
            </div>
        </div>

        <div className="space-y-3">
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map(appointment => (
              <div key={appointment.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                 <div className="p-2 rounded-full bg-primary/20">
                     <User className="h-5 w-5 text-primary"/>
                 </div>
                <div className="flex-1">
                  <div className="font-semibold">{appointment.name}</div>
                  <div className="text-sm text-muted-foreground">{appointment.preferredTime}</div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => router.push('/appointments')}>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            ))
          ) : (
             <div className="text-center py-8 text-muted-foreground flex flex-col items-center justify-center h-48">
                <CalendarDays className="h-10 w-10 mb-2"/>
                <p>No appointments for {format(selectedDate, 'PPP')}.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
