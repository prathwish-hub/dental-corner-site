import { AppointmentsList } from '@/components/appointments/appointments-list';
import { Suspense } from 'react';

export default function AppointmentsPage() {
  return (
    <div className="h-full">
      <Suspense fallback={<div>Loading appointments...</div>}>
        <AppointmentsList />
      </Suspense>
    </div>
  );
}
