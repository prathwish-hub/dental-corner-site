
'use client';

import type { Appointment, AppointmentStatus } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { ArrowRight, CalendarOff } from 'lucide-react';

const getStatusVariant = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'canceled':
        return 'destructive';
      default:
        return 'outline';
    }
};

const formatDate = (date: string | Timestamp) => {
    if (date instanceof Timestamp) {
      return format(date.toDate(), 'PPP');
    }
    return format(new Date(date), 'PPP');
}

export function RecentAppointments({ appointments }: { appointments: Appointment[] }) {
    const router = useRouter();

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Recent Appointments</CardTitle>
                <CardDescription>A list of the latest appointments scheduled.</CardDescription>
            </CardHeader>
            <CardContent>
                {appointments.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Patient</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                            {appointments.map(appointment => (
                                <TableRow key={appointment.id}>
                                    <TableCell>
                                        <div className="font-medium">{appointment.name}</div>
                                        <div className="text-sm text-muted-foreground">{appointment.service}</div>
                                    </TableCell>
                                    <TableCell>{formatDate(appointment.preferredDate)}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant={getStatusVariant(appointment.status)} className="capitalize">{appointment.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                    </TableBody>
                </Table>
                 ) : (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/50 p-12 text-center h-full">
                        <CalendarOff className="h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No Recent Appointments</h3>
                        <p className="text-muted-foreground">New appointments will appear here.</p>
                    </div>
                )}
            </CardContent>
            {appointments.length > 0 && (
                <CardFooter className="justify-end border-t pt-6">
                    <Button variant="ghost" size="sm" onClick={() => router.push('/appointments')}>
                        View All Appointments
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
}
