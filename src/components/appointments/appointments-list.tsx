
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Check, X, Clock, CalendarIcon, Phone, Mail, PhoneCall } from 'lucide-react';
import { format } from 'date-fns';
import { sendConfirmation } from '@/ai/flows/send-notification-flow';

const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const formatDate = (date: string | Timestamp) => {
    if (date instanceof Timestamp) {
      return format(date.toDate(), 'PPP');
    }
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

        <div className="flex justify-end space-x-2 pt-4 border-t">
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
  const [activeTab, setActiveTab] = useState<AppointmentStatus | 'all'>('all');

  useEffect(() => {
    const q = query(collection(db, 'appointments'), orderBy('preferredDate', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const appts: Appointment[] = [];
      querySnapshot.forEach((doc) => {
        appts.push({ id: doc.id, ...doc.data() } as Appointment);
      });
      setAppointments(appts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredAppointments = useMemo(() => {
    if (activeTab === 'all') return appointments;
    return appointments.filter((appt) => appt.status === activeTab);
  }, [appointments, activeTab]);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/4" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <Tabs onValueChange={(value) => setActiveTab(value as any)} defaultValue="all">
      <TabsList className="grid w-full grid-cols-4 mb-4">
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="pending">Pending</TabsTrigger>
        <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
        <TabsTrigger value="canceled">Canceled</TabsTrigger>
      </TabsList>
      
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <AppointmentCard key={appointment.id} appointment={appointment} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center">
            <Clock className="h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No appointments found</h3>
            <p className="text-muted-foreground">There are no appointments with this status.</p>
          </div>
        )}
      </div>
    </Tabs>
  );
}
