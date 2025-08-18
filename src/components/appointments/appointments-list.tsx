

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
import { Calendar, useDayPicker } from '@/components/ui/calendar';
import { Check, X, Clock, CalendarIcon, Phone, Mail, PhoneCall, FileDown } from 'lucide-react';
import { format, isSameDay, startOfDay, isWithinInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { sendConfirmation } from '@/ai/flows/send-notification-flow';
import * as XLSX from 'xlsx';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useSearchParams } from 'next/navigation';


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
             <div className="flex items-center gap-2">
                <Badge variant={getStatusVariant(appointment.status)} className="capitalize">{appointment.status}</Badge>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleUpdateStatus('confirmed')} disabled={isUpdating || appointment.status === 'confirmed'}>
                            <Check className="mr-2 h-4 w-4" />
                            <span>Confirm</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus('canceled')} disabled={isUpdating || appointment.status === 'canceled'}>
                            <X className="mr-2 h-4 w-4" />
                            <span>Cancel</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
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
        
        {appointment.message && <p className="text-sm pt-2 italic border-t mt-4">"{appointment.message}"</p>}

      </CardContent>
    </Card>
  );
};

type FilterView = 'day' | 'week' | 'month' | 'year' | 'pending';

export function AppointmentsList() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [filterView, setFilterView] = useState<FilterView>('day');
  const [month, setMonth] = useState<Date>(new Date());
  const searchParams = useSearchParams();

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

  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter === 'pending') {
        setFilterView('pending');
        setSelectedDate(undefined);
    }
  }, [searchParams])

  const filteredAppointments = useMemo(() => {
    if (filterView === 'pending') {
        return appointments.filter(a => a.status === 'pending');
    }
    
    if (!selectedDate) return appointments;
    
    let interval;
    switch(filterView) {
        case 'day':
            return appointments.filter((appt) => {
                const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
                return isSameDay(apptDate, selectedDate);
            });
        case 'week':
            interval = { start: startOfWeek(selectedDate), end: endOfWeek(selectedDate) };
            break;
        case 'month':
            interval = { start: startOfMonth(selectedDate), end: endOfMonth(selectedDate) };
            break;
        case 'year':
            interval = { start: startOfYear(selectedDate), end: endOfYear(selectedDate) };
            break;
        default:
            return appointments;
    }

    return appointments.filter((appt) => {
        const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
        return isWithinInterval(apptDate, interval);
    });

  }, [appointments, selectedDate, filterView]);
  
  const appointmentDates = useMemo(() => {
    const dates = new Set<number>();
    appointments.forEach((appt) => {
        const apptDate = appt.preferredDate instanceof Timestamp ? appt.preferredDate.toDate() : new Date(appt.preferredDate);
        dates.add(startOfDay(apptDate).getTime());
    });
    return Array.from(dates).map(time => new Date(time));
  }, [appointments]);

  const handleExport = () => {
    const dataToExport = filteredAppointments.map(a => ({
        Name: a.name,
        Email: a.email,
        Phone: a.phone,
        Service: a.service,
        Date: a.preferredDate instanceof Timestamp ? format(a.preferredDate.toDate(), 'PPP') : format(new Date(a.preferredDate), 'PPP'),
        Time: a.preferredTime,
        Status: a.status,
        Message: a.message || '',
    }));

    if (dataToExport.length === 0) {
        alert("No data to export for the selected filter.");
        return;
    }

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Appointments");
    XLSX.writeFile(workbook, `Appointments_Report_${filterView}.xlsx`);
  };
  
  const getFilterButtonText = () => {
      if (filterView === 'pending') return "Viewing: Pending Appointments";
      if (!selectedDate) return "All Appointments";
      switch(filterView) {
          case 'day': return `Viewing: ${format(selectedDate, 'PPP')}`;
          case 'week': return `Viewing Week: ${format(startOfWeek(selectedDate), 'MMM d')} - ${format(endOfWeek(selectedDate), 'MMM d, yyyy')}`;
          case 'month': return `Viewing Month: ${format(selectedDate, 'MMMM yyyy')}`;
          case 'year': return `Viewing Year: ${format(selectedDate, 'yyyy')}`;
      }
  }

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
    <div className="space-y-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold font-headline">Appointments</h1>
            <p className="text-muted-foreground">
              View and manage all scheduled appointments.
            </p>
        </div>
        <Button onClick={handleExport}>
            <FileDown className="mr-2 h-4 w-4" />
            Export to Excel
        </Button>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1 space-y-4">
            <Card>
                <CardContent className="p-0">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                            setSelectedDate(date);
                            setFilterView('day');
                        }}
                        month={month}
                        onMonthChange={setMonth}
                        className="w-full"
                         footer={
                            <div className="px-3 pb-2">
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => {
                                        const today = new Date();
                                        setSelectedDate(today);
                                        setMonth(today);
                                        setFilterView('day');
                                    }}
                                >
                                    Go to Today
                                </Button>
                            </div>
                        }
                        classNames={{
                          month: "space-y-4 p-3",
                          caption_label: "flex items-center text-sm font-medium",
                          caption_dropdowns: "flex items-center gap-1",
                          day_cell: "relative",
                        }}
                        modifiers={{
                           hasAppointment: appointmentDates,
                        }}
                        modifiersClassNames={{
                            hasAppointment: "has-appointment",
                        }}
                        components={{
                            Dropdown: ({...props}) => {
                                const { fromDate, toDate, fromMonth, toMonth, fromYear, toYear } = useDayPicker();
                                const options = [];
                                if (props.name === 'months') {
                                    for(let i = 0; i < 12; i++){
                                        options.push(<SelectItem key={i} value={i.toString()}>{format(new Date(new Date().setMonth(i)), "MMM")}</SelectItem>)
                                    }
                                } else if (props.name === 'years') {
                                    const a = fromYear?.getFullYear() ?? new Date().getFullYear() - 4;
                                    const b = toYear?.getFullYear() ?? new Date().getFullYear() + 4;
                                    for(let i = a; i <= b; i++){
                                        options.push(<SelectItem key={i} value={i.toString()}>{i}</SelectItem>)
                                    }
                                }

                                return (
                                <Select
                                  onValueChange={(newValue) => {
                                      const newDate = new Date(month);
                                      if (props.name === 'months') {
                                        newDate.setMonth(parseInt(newValue));
                                      } else if (props.name === 'years') {
                                        newDate.setFullYear(parseInt(newValue));
                                      }
                                      setMonth(newDate);
                                  }}
                                  value={props.value?.toString()}
                                >
                                  <SelectTrigger>{format(month, props.name === 'months' ? 'MMM' : 'yyyy')}</SelectTrigger>
                                  <SelectContent>
                                    {options}
                                  </SelectContent>
                                </Select>
                              )
                            }
                        }}
                    />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Filter Options</CardTitle>
                    <CardDescription>Select a time range to view appointments.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    <Button onClick={() => setFilterView('day')} variant={filterView === 'day' ? 'default' : 'outline'} disabled={!selectedDate}>Day</Button>
                    <Button onClick={() => setFilterView('week')} variant={filterView === 'week' ? 'default' : 'outline'} disabled={!selectedDate}>Week</Button>
                    <Button onClick={() => setFilterView('month')} variant={filterView === 'month' ? 'default' : 'outline'} disabled={!selectedDate}>Month</Button>
                    <Button onClick={() => setFilterView('year')} variant={filterView === 'year' ? 'default' : 'outline'} disabled={!selectedDate}>Year</Button>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2 space-y-4">
             <div className="text-sm text-muted-foreground font-medium p-2 rounded-md bg-muted text-center">
                {getFilterButtonText()}
            </div>
            {filteredAppointments.length > 0 ? (
            filteredAppointments.map((appointment) => (
                <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
            ) : (
            <div className="col-span-full flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center h-[calc(100%-2rem)]">
                <CalendarIcon className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No appointments</h3>
                <p className="text-muted-foreground">There are no appointments scheduled for this time range.</p>
            </div>
            )}
        </div>
    </div>
    </div>
  );
}
