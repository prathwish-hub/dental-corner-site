import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import Link from 'next/link';
import React from 'react';

const ToothIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M9.36,1.92a4.4,4.4,0,0,1,5.28,0L17,3.46a2.2,2.2,0,0,1,1.5.21,2.2,2.2,0,0,1,.89,1.2l.33,1.28a2.2,2.2,0,0,0,1.59,1.59l1.28.33a2.2,2.2,0,0,1,1.2.89,2.2,2.2,0,0,1,.21,1.5l-.54,2.12a2.2,2.2,0,0,0,0,1.78l.54,2.12a2.2,2.2,0,0,1-.21,1.5,2.2,2.2,0,0,1-.89,1.2l-1.28.33a2.2,2.2,0,0,0-1.59,1.59l-.33,1.28a2.2,2.2,0,0,1-1.2.89,2.2,2.2,0,0,1-1.5.21l-2.36,1.54a4.4,4.4,0,0,1-5.28,0L7,20.54a2.2,2.2,0,0,1-1.5-.21,2.2,2.2,0,0,1-.89-1.2l-.33-1.28a2.2,2.2,0,0,0-1.59-1.59L1.41,16a2.2,2.2,0,0,1-1.2-.89,2.2,2.2,0,0,1-.21-1.5L.54,11.5a2.2,2.2,0,0,0,0-1.78L-.54,7.58a2.2,2.2,0,0,1,.21-1.5,2.2,2.2,0,0,1,.89-1.2l1.28-.33A2.2,2.2,0,0,0,3.47,3.36l.33-1.28a2.2,2.2,0,0,1,1.2-.89,2.2,2.2,0,0,1,1.5-.21Z" />
    </svg>
);

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Link href="/login" className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
            <ToothIcon className="h-8 w-8" />
          </Link>
          <h1 className="text-3xl font-bold text-center text-foreground font-headline">Reset Password</h1>
          <p className="text-muted-foreground text-center">Enter your email to receive a reset link.</p>
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
