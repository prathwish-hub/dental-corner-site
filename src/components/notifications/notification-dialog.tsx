
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Appointment, AppointmentStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Check, Mail, Phone, Calendar as CalendarIcon, Bell, ArrowRight } from 'lucide-react';
import { format, startOfDay } from 'date-fns';
import { ScrollArea } from '../ui/scroll-area';
import { Skeleton } from '../ui/skeleton';
import { sendConfirmation } from '@/ai/flows/send-notification-flow';
import { useRouter } from 'next/navigation';

const NotificationItem = ({ appointment, onUpdate }: { appointment: Appointment, onUpdate: (status: AppointmentStatus) => Promise<void> }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const router = useRouter();

  const handleConfirm = async () => {
    setIsUpdating(true);
    await onUpdate('confirmed');
    setIsUpdating(false);
  };
  
  const handleViewDetails = () => {
      router.push(`/appointments`);
  }

  const formatDate = (date: string | Timestamp) => {
    if (date instanceof Timestamp) {
      return format(date.toDate(), 'PPP');
    }
    return format(new Date(date), 'PPP');
  }

  return (
    <div className="p-3 rounded-lg bg-secondary/50 flex items-start gap-4">
      <div className="p-2 rounded-full bg-primary/20 mt-1">
        <Bell className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1 space-y-1">
        <p className="font-semibold">{appointment.name}</p>
        <p className="text-sm text-muted-foreground">{appointment.service}</p>
        <div className="text-xs text-muted-foreground flex items-center gap-2">
            <CalendarIcon className="h-3 w-3" />
            <span>{formatDate(appointment.preferredDate)} at {appointment.preferredTime}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Button size="sm" onClick={handleConfirm} disabled={isUpdating}>
          <Check className="mr-2 h-4 w-4" /> Confirm
        </Button>
         <Button size="sm" variant="outline" onClick={handleViewDetails}>
            <ArrowRight className="mr-2 h-4 w-4" /> Details
        </Button>
      </div>
    </div>
  );
};


export function NotificationDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!open) {
      setLoading(true); // Reset loading state when dialog is closed
      return;
    };

    const q = query(collection(db, 'appointments'), where('status', '==', 'pending'), where('preferredDate', '>=', startOfDay(new Date())));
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
  }, [open]);

  const handleUpdateStatus = async (appointment: Appointment, status: AppointmentStatus) => {
    const appointmentRef = doc(db, 'appointments', appointment.id);
    try {
      await updateDoc(appointmentRef, { status });
      
      if (status === 'confirmed') {
        const formatDate = (date: string | Timestamp) => {
            if (date instanceof Timestamp) {
                return format(date.toDate(), 'PPP');
            }
            return format(new Date(date), 'PPP');
        }
          try {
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
                    description: `Appointment confirmed and notification sent.`,
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Warning',
                    description: `Appointment confirmed, but failed to send notification. ${notificationResult.message}`,
                });
            }
          } catch (e: any) {
             toast({
                variant: 'destructive',
                title: 'Notification Error',
                description: `Appointment confirmed, but failed to send notification: ${e.message}`,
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
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pending Appointments</DialogTitle>
          <DialogDescription>Review and confirm new appointment requests.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-72">
            <div className="space-y-3 pr-4">
                {loading ? (
                    [...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
                ) : appointments.length > 0 ? (
                    appointments.map(app => (
                        <NotificationItem 
                            key={app.id} 
                            appointment={app} 
                            onUpdate={(status) => handleUpdateStatus(app, status)}
                        />
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-full pt-16 text-muted-foreground">
                        <Bell className="h-12 w-12 mb-4" />
                        <h3 className="font-semibold">All caught up!</h3>
                        <p className="text-sm">There are no new pending appointments.</p>
                    </div>
                )}
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
