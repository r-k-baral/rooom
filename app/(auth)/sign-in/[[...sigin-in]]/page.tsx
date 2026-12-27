import { Metadata } from 'next';
import { SignIn } from '@clerk/nextjs';

import { clerkForm } from '@/constants/clerk';

export const metadata: Metadata = { title: 'Log in' };

export default function SignInPage() {
  return <SignIn appearance={clerkForm} />;
}
