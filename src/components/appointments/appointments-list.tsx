
'use client';

import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';
import { Check, X, Clock, CalendarIcon, Phone, Mail, PhoneCall } from 'lucide-react';
import { format, isSameDay, startOfDay } from 'date-fns';
import { sendConfirmation } from '@/ai/flows/send-notification-flow';

const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const formatDate = (date: string | Timestamp) => {
    if (date instanceof Timestamp) {
      return format(date.toDate(), 'PPP');
    }
    // When date is a string from Firestore, it's in ISO format
    return format(new Date(date), 'PPP');
  }

  const handleUpdateStatus = async (status: AppointmentStatus) => {
    setIsUpdating(true);
    const appointmentRef = doc(db, 'appointments', appointment.id);
    try {
      await updateDoc(appointmentRef, { status });
      
      if (status === 'confirmed') {
          const notificationResult = await sendConfirmation({
            name: appointment.name,
            email: appointment.email,
            phone: appointment.phone,
            date: formatDate(appointment.preferredDate),
            time: appointment.preferredTime,
            service: appointment.service,
          });
          if (notificationResult.success) {
              toast({
                title: 'Success',
                description: `Appointment confirmed and notifications sent.`,
              });
          } else {
               toast({
                variant: 'destructive',
                title: 'Warning',
                description: `Appointment confirmed, but failed to send notifications. ${notificationResult.message}`,
              });
          }
      } else {
         toast({
            title: 'Success',
            description: `Appointment has been set to ${status}.`,
         });
      }

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update appointment status.',
      });
    } finally {
        setIsUpdating(false);
    }
  };

  const getStatusVariant = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'canceled':
        return 'destructive';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
            <div>
                <CardTitle>{appointment.name}</CardTitle>
                <CardDescription>{appointment.service}</CardDescription>
            </div>
            <Badge variant={getStatusVariant(appointment.status)} className="capitalize">{appointment.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center">
                <CalendarIcon className="mr-2 h-4 w-4" />
                <span>{formatDate(appointment.preferredDate)} at {appointment.preferredTime}</span>
            </div>
            <div className="flex items-center">
                <Mail className="mr-2 h-4 w-4" />
                <a href={`mailto:${appointment.email}`} className="hover:underline">{appointment.email}</a>
            </div>
             <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <Phone className="mr-2 h-4 w-4" />
                    <span>{appointment.phone}</span>
                </div>
                <Button asChild variant="outline" size="sm">
                    <a href={`tel:${appointment.phone}`}>
                        <PhoneCall className="mr-2 h-4 w-4" />
                        Call
                    </a>
                </Button>
            </div>
        </div>
        
        {appointment.message && <p className="text-sm pt-2 italic">"{appointment.message}"</p>}

        <div className="flex flex-wrap justify-end gap-2 pt-4 border-t">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleUpdateStatus('pending')}
            disabled={isUpdating || appointment.status === 'pending'}
          >
            <Clock className="mr-2 h-4 w-4" />
            Pending
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleUpdateStatus('canceled')}
            disabled={isUpdating || appointment.status === 'canceled'}
          >
            <X className="mr-2 h-4 w-4" />
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={() => handleUpdateStatus('confirmed')}
            disabled={isUpdating || appointment.status === 'confirmed'}
          >
            <Check className="mr-2 h-4 w-4" />
            Confirm
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export function AppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('preferredDate', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const appts: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        appts.push({ id: doc.id, ...doc.data() } as Appointment);
      });
      setAppointments(appts);
      setLoading(false);
    }, () => {
        setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const appointmentsForSelectedDay = useMemo(() => {
    if (!selectedDate) return [];
    return appointments.filter((appt) => {
        const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
        return isSameDay(apptDate, selectedDate);
    });
  }, [appointments, selectedDate]);
  
  const appointmentDates = useMemo(() => {
    const dates = new Set<number>();
    appointments.forEach((appt) => {
        const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
        dates.add(startOfDay(apptDate).getTime());
    });
    return Array.from(dates).map(time => new Date(time));
  }, [appointments]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
            <Card>
                <CardContent className="p-2">
                    <Skeleton className="w-full aspect-square" />
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-2 space-y-4">
             <Skeleton className="h-44 w-full" />
             <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
            <Card>
                <CardContent className="p-0">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="w-full"
                        classNames={{
                          month: "space-y-4 p-3",
                          day_cell: "relative",
                        }}
                        modifiers={{
                           hasAppointment: appointmentDates,
                        }}
                        modifiersClassNames={{
                            hasAppointment: "has-appointment",
                        }}
                    />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2 space-y-4">
            {appointmentsForSelectedDay.length > 0 ? (
            appointmentsForSelectedDay.map((appointment) => (
                <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
            ) : (
            <div className="col-span-full flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center h-full">
                <CalendarIcon className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No appointments</h3>
                <p className="text-muted-foreground">There are no appointments scheduled for this day.</p>
            </div>
            )}
        </div>
    </div>
  );
}
