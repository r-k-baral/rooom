import { Metadata } from 'next';
import { SignUp } from '@clerk/nextjs';

import { clerkForm } from '@/constants/clerk';

export const metadata: Metadata = { title: 'Sign up' };

export default function SignUpPage() {
  return <SignUp appearance={clerkForm} />;
}
