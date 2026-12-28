import { ReactNode } from 'react';
import Link from 'next/link';

import RoomSign from '@/components/RoomSign';

const AuthLayout = ({ children }: Readonly<{ children: ReactNode }>) => (
  <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="wall flex flex-col justify-between gap-10 p-6 sm:p-10 lg:p-14">
      <Link href="/" className="self-start py-2 font-semibold lg:text-lg">
        Back to the front page
      </Link>
      <RoomSign isLarge className="w-full max-w-[210px] lg:max-w-[560px]" />
      <p className="rise display max-w-[14em] text-[44px] max-lg:hidden xl:text-[56px]">
        Video meetings, held in your browser.
      </p>
    </div>
    <main className="auth-form flex items-center justify-center px-4 py-10">{children}</main>
  </div>
);

export default AuthLayout;
