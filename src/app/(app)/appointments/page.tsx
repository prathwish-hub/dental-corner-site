import { AppointmentsList } from '@/components/appointments/appointments-list';

export default function AppointmentsPage() {
  return (
    <div className="container mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-headline">Appointments</h1>
        <p className="text-muted-foreground">
          View and manage all scheduled appointments.
        </p>
      </div>
      <AppointmentsList />
    </div>
  );
}
