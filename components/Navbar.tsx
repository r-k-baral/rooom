import Link from 'next/link';
import { SignedIn, UserButton } from '@clerk/nextjs';

import MobileNav from './MobileNav';
import RoomSign from './RoomSign';

const Navbar = () => {
  return (
    <header className="flex-between sticky top-0 z-40 h-[72px] w-full bg-wine px-5 text-white sm:px-7">
      <Link href="/" aria-label="Room home" className="py-2">
        <RoomSign className="w-[104px]" />
      </Link>
      <div className="flex items-center gap-4">
        <SignedIn>
          <UserButton />
        </SignedIn>
        <MobileNav />
      </div>
    </header>
  );
};

export default Navbar;
