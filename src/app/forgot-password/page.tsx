import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { Tooth } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Link href="/login" className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
            <Tooth className="h-8 w-8" />
          </Link>
          <h1 className="text-3xl font-bold text-center text-foreground font-headline">Reset Password</h1>
          <p className="text-muted-foreground text-center">Enter your email to receive a reset link.</p>
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
