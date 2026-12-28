import { ReactNode } from 'react';

import ReminderWatcher from '@/components/ReminderWatcher';
import StreamVideoProvider from '@/providers/StreamClientProvider';

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <main>
      <StreamVideoProvider>
        <ReminderWatcher />
        {children}
      </StreamVideoProvider>
    </main>
  );
};

export default RootLayout;
