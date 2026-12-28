'use client';

import { useEffect, useState } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import NavLinks from './NavLinks';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'room-sidebar-closed';

/** Shows icons only on tablets, and on computers when the user closes it. */
const Sidebar = () => {
  const [isClosed, setIsClosed] = useState(false);

  useEffect(() => {
    try {
      setIsClosed(localStorage.getItem(STORAGE_KEY) === 'true');
    } catch {
      // Without browser storage the menu starts open
    }
  }, []);

  const toggle = () => {
    setIsClosed(!isClosed);
    try {
      localStorage.setItem(STORAGE_KEY, String(!isClosed));
    } catch {
      // The menu still works, but the choice is not remembered
    }
  };

  const Icon = isClosed ? PanelLeftOpen : PanelLeftClose;
  const label = isClosed ? 'Open menu' : 'Close menu';

  return (
    <aside
      className={cn(
        'sticky top-[72px] flex h-[calc(100dvh-72px)] shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-bar-line bg-bar-side p-3 transition-[width] duration-200 motion-reduce:transition-none max-sm:hidden',
        isClosed ? 'lg:w-[78px]' : 'lg:w-[248px]',
      )}
    >
      <NavLinks labels={isClosed ? 'hidden' : 'desktop'} />
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-expanded={!isClosed}
        title={isClosed ? label : undefined}
        className="mt-auto flex min-h-[52px] shrink-0 items-center gap-4 whitespace-nowrap px-4 text-[17px] font-medium text-on-bar transition-colors hover:bg-on-bar/10 max-lg:hidden"
      >
        <Icon className="size-[22px] shrink-0" strokeWidth={1.8} aria-hidden />
        {!isClosed && label}
      </button>
    </aside>
  );
};

export default Sidebar;
