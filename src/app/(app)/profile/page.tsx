import { ProfileForm } from "@/components/profile/profile-form";
import { Suspense } from "react";

export default function ProfilePage() {
  return (
    <div className="container mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-headline">Profile</h1>
        <p className="text-muted-foreground">
          View and manage your account details.
        </p>
      </div>
      <Suspense fallback={<div>Loading...</div>}>
          <ProfileForm />
      </Suspense>
    </div>
  );
}
