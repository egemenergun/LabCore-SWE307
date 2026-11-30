/** Owner: Emin İbrahimoğlu (Frontend) */
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { ROLE_LABELS, loginSchema, type LoginInput, type Role } from '@labcore/shared';
import { useAuth } from '../auth/AuthProvider';
import { LogoMark } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Field';
import { reportError } from '../lib/forms';

const DEMO_PASSWORD = 'LabCore!2026';
const DEMO_ACCOUNTS: { name: string; email: string; role: Role }[] = [
  { name: 'Ali Demir', email: 'student@labcore.test', role: 'student' },
  { name: 'Zeynep Arslan', email: 'student2@labcore.test', role: 'student' },
  { name: 'Ayşe Yılmaz', email: 'staff@labcore.test', role: 'staff' },
  { name: 'Mehmet Kaya', email: 'tech@labcore.test', role: 'technician' },
  { name: 'Can Öztürk', email: 'tech2@labcore.test', role: 'technician' },
  { name: 'System Admin', email: 'admin@labcore.test', role: 'admin' },
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  const { errors } = form.formState;

  if (user && !submitting) return <Navigate to="/" replace />;

  const submit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      await login(values);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from !== '/login' ? from : '/', { replace: true });
    } catch (e) {
      setSubmitting(false);
      reportError(e);
    }
  });

  function fill(email: string) {
    form.setValue('email', email, { shouldValidate: true });
    form.setValue('password', DEMO_PASSWORD, { shouldValidate: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 to-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="size-12 rounded-2xl" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Sign in to LabCore</h1>
          <p className="mt-1 text-sm text-slate-500">Smart lab equipment checkout &amp; fault management</p>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} noValidate className="space-y-4">
            <Input label="E-mail" type="email" autoComplete="username" autoFocus error={errors.email?.message} {...form.register('email')} />
            <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...form.register('password')} />
            <Button type="submit" className="w-full" loading={submitting}>
              Sign in
            </Button>
          </form>
        </Card>
        <Card className="mt-4 p-4">
          <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Demo accounts</h2>
          <p className="mt-0.5 text-xs text-slate-500">Click one to fill the form (password: {DEMO_PASSWORD}).</p>
          <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <button
                  type="button"
                  onClick={() => {
                    fill(a.email);
                    toast.dismiss();
                  }}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left hover:border-brand-300 hover:bg-brand-50"
                >
                  <span className="block text-sm font-medium text-slate-800">{a.name}</span>
                  <span className="block text-xs text-slate-500">{ROLE_LABELS[a.role]} · {a.email}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
