import { LoginForm } from '@/components/auth/login-form';
import { Tooth } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
            <Tooth className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-center text-foreground font-headline">Dental Corner</h1>
          <p className="text-muted-foreground text-center">Admin & Receptionist Login</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
