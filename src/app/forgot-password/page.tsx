import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import Link from 'next/link';
import React from 'react';

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" style={{stopColor: '#FFDD00', stopOpacity: 1}} />
                <stop offset="100%" style={{stopColor: '#FF9500', stopOpacity: 1}} />
            </radialGradient>
        </defs>
        <circle cx="22" cy="22" r="22" fill="url(#grad1)" />
        <path d="M26.939,12.991c-0.63,1.699-2.28,2.831-4.14,2.831c-1.861,0-3.51-1.132-4.14-2.831c-0.22-0.59,0.22-1.24,0.84-1.24h6.58C26.719,11.751,27.159,12.401,26.939,12.991z" fill="white" />
        <path d="M29,20c0,4.418-3.582,8-8,8s-8-3.582-8-8c0-2.085,0.793-3.97,2.086-5.414C16.923,12.749,19.333,12,21,12c2.085,0,4.07,1.063,5.914,2.586C28.207,16.03,29,17.915,29,20z M21,30c-5.523,0-10-4.477-10-10c0-2.761,1.119-5.238,2.929-7.071C15.253,11.597,17.918,10,21,10c3.63,0,6.79,1.938,8.071,4.929C29.881,14.762,31,17.239,31,20C31,25.523,26.523,30,21,30z" fill="white" />
        <path d="M19.16,11.04c-0.419-0.419-1.1-0.419-1.519,0l-1.78,1.78c-0.419,0.419-0.419,1.1,0,1.519l1.43,1.43c0.419,0.419,1.1,0.419,1.519,0l1.78-1.78c0.419-0.419,0.419-1.1,0-1.519L19.16,11.04z" fill="white" />
        <path d="M14.07,24.22c-0.48-0.64-0.32-1.6,0.32-2.08l6.08-4.56c0.64-0.48,1.6-0.32,2.08,0.32c0.48,0.64,0.32,1.6-0.32,2.08l-6.08,4.56C15.51,24.98,14.55,24.86,14.07,24.22z" fill="white"/>
        <path d="M24.22,14.07c-0.64-0.48-1.6-0.32-2.08,0.32l-4.56,6.08c-0.48,0.64-0.32,1.6,0.32,2.08c0.64,0.48,1.6,0.32,2.08-0.32l4.56-6.08C24.98,15.51,24.86,14.55,24.22,14.07z" fill="white"/>
    </svg>
);

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <Link href="/login" className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
            <LogoIcon className="h-16 w-16" />
          </Link>
          <h1 className="text-3xl font-bold text-center text-foreground font-headline">Reset Password</h1>
          <p className="text-muted-foreground text-center">Enter your email to receive a reset link.</p>
        </div>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
