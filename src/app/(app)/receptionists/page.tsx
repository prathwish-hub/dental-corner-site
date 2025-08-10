import { ReceptionistsList } from "@/components/receptionists/receptionists-list";
import { Suspense } from "react";

export default function ReceptionistsPage() {
  return (
    <div className="container mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-headline">Receptionists</h1>
        <p className="text-muted-foreground">
          Manage receptionist accounts for the clinic.
        </p>
      </div>
      <Suspense fallback={<div>Loading...</div>}>
        <ReceptionistsList />
      </Suspense>
    </div>
  );
}
