import { AppointmentsList } from '@/components/appointments/appointments-list';
import { Suspense } from 'react';

export default function AppointmentsPage() {
  return (
    <div className="container mx-auto h-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-headline">Appointments</h1>
        <p className="text-muted-foreground">
          Select a date to view and manage all scheduled appointments for that day.
        </p>
      </div>
      <Suspense fallback={<div>Loading appointments...</div>}>
        <AppointmentsList />
      </Suspense>
    </div>
  );
}
