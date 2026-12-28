import Link from 'next/link';
import { SignedIn, UserButton } from '@clerk/nextjs';

import MobileNav from './MobileNav';
import RoomSign from './RoomSign';
import ThemePicker from './ThemePicker';

const Navbar = () => {
  return (
    <header className="flex-between sticky top-0 z-40 h-[72px] w-full border-b border-bar-line bg-bar px-5 text-on-bar sm:px-7">
      <Link href="/" aria-label="Room home" className="py-2">
        <RoomSign className="w-[104px]" />
      </Link>
      <div className="flex items-center gap-3 sm:gap-4">
        <ThemePicker />
        <SignedIn>
          <UserButton />
        </SignedIn>
        <MobileNav />
      </div>
    </header>
  );
};

export default Navbar;
