import { ReactNode } from 'react';

import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

const HomeLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <>
      <Navbar />
      <div className="flex">
        <Sidebar />
        <div className="min-h-[calc(100dvh-72px)] min-w-0 flex-1 px-5 pb-16 pt-8 sm:px-10 sm:pt-12">
          <div className="mx-auto w-full max-w-[1240px]">{children}</div>
        </div>
      </div>
    </>
  );
};

export default HomeLayout;
