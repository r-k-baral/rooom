'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';

import NavLinks from './NavLinks';
import RoomSign from './RoomSign';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from './ui/sheet';

const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="flex-center -mr-2 size-11 sm:hidden"
        >
          <Menu className="size-7" aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="overflow-y-auto border-bar-line bg-bar-side px-3 text-on-bar"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <RoomSign className="mb-10 ml-4 w-[120px]" />
        <NavLinks onNavigate={() => setIsOpen(false)} />
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
