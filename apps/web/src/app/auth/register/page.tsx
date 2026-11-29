import type { Metadata } from 'next';

import { AuthPageHeader } from '@/components/auth/auth-shell';
import { RegisterForm } from '@/components/forms/register-form';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Join Dealo as a company or a professional. Free for professionals.',
  alternates: { canonical: '/auth/register' },
  robots: { index: false, follow: true },
};

export default function RegisterPage() {
  return (
    <>
      <AuthPageHeader preset="register" />
      <RegisterForm variant="page" />
    </>
  );
}
