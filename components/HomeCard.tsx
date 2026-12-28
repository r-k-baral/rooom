import { ArrowRight, LucideIcon } from 'lucide-react';

import { cn } from '@/lib/utils';

interface HomeCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  // The main action is a piece of wood, the others are plain rows
  isMain?: boolean;
  handleClick: () => void;
}

const HomeCard = ({
  icon: Icon,
  title,
  description,
  isMain = false,
  handleClick,
}: HomeCardProps) => (
  <button
    type="button"
    onClick={handleClick}
    className={cn(
      'group flex w-full text-left',
      isMain
        ? 'plate min-h-[220px] flex-col justify-between gap-8 p-6 transition-transform duration-200 active:translate-x-[3px] active:translate-y-[3px] sm:min-h-[270px] sm:p-8'
        : 'items-center gap-5 border-b border-line py-5 transition-colors hover:bg-soft sm:px-3',
    )}
  >
    <Icon
      className={cn('shrink-0', isMain ? 'size-10' : 'size-7 text-primary')}
      strokeWidth={1.6}
      aria-hidden
    />
    <span className="min-w-0 flex-1 last:flex-none">
      <span
        className={cn(
          'display block',
          isMain ? 'engraved text-[44px] sm:text-[68px]' : 'text-[23px]',
        )}
      >
        {title}
      </span>
      <span
        className={cn(
          'mt-1 block',
          isMain ? 'text-lg font-medium' : 'text-muted',
        )}
      >
        {description}
      </span>
    </span>
    {!isMain && (
      <ArrowRight
        className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1"
        strokeWidth={1.8}
        aria-hidden
      />
    )}
  </button>
);

export default HomeCard;
