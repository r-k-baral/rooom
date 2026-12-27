'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import InstallButton from './InstallButton';
import { sidebarLinks } from '@/constants';
import { cn } from '@/lib/utils';

interface NavLinksProps {
  // Where the names are shown. Without a name, only the icon is visible.
  labels?: 'always' | 'desktop' | 'hidden';
  onNavigate?: () => void;
}

const NavLinks = ({ labels = 'always', onNavigate }: NavLinksProps) => {
  const pathname = usePathname();
  const row =
    'flex min-h-[52px] items-center gap-4 whitespace-nowrap px-4 text-[17px] font-medium text-blush transition-colors';
  const labelClassName = cn(
    labels === 'desktop' && 'max-lg:sr-only',
    labels === 'hidden' && 'sr-only',
  );

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {sidebarLinks.map(({ icon: Icon, route, label }) => {
        const isActive = pathname === route;

        return (
          <Link
            key={route}
            href={route}
            onClick={onNavigate}
            title={labels === 'always' ? undefined : label}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              row,
              isActive ? 'bg-blush text-wine' : 'hover:bg-white/10',
            )}
          >
            <Icon className="size-[22px] shrink-0" strokeWidth={1.8} aria-hidden />
            <span className={labelClassName}>{label}</span>
          </Link>
        );
      })}
      <InstallButton
        className={cn(row, 'hover:bg-white/10')}
        labelClassName={labelClassName}
      />
    </nav>
  );
};

export default NavLinks;
