'use client';

import { Copy } from 'lucide-react';

import { Button } from './ui/button';
import { useCopyLink } from '@/hooks/useCopyLink';
import { formatDateTime } from '@/lib/meetings';

interface MeetingCardProps {
  title: string;
  date?: Date | string;
  isPreviousMeeting?: boolean;
  buttonText: string;
  handleClick: () => void;
  link: string;
}

// The block on the left already shows the day and month
const formatDayAndTime = (day: Date) =>
  day.getFullYear() === new Date().getFullYear()
    ? day.toLocaleString(undefined, {
        weekday: 'long',
        hour: 'numeric',
        minute: '2-digit',
      })
    : formatDateTime(day);

const MeetingCard = ({
  title,
  date,
  isPreviousMeeting,
  handleClick,
  link,
  buttonText,
}: MeetingCardProps) => {
  const copyLink = useCopyLink();
  const day = date ? new Date(date) : undefined;

  return (
    <article className="flex flex-col gap-5 border-t border-line py-6 last:border-b md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-5">
        {day && (
          <p
            aria-hidden
            className="flex size-[72px] shrink-0 flex-col items-center justify-center bg-soft text-primary"
          >
            <span className="display text-[30px] leading-none">
              {day.getDate()}
            </span>
            <span className="mt-1 text-sm font-semibold leading-none">
              {day.toLocaleDateString('en-US', { month: 'short' })}
            </span>
          </p>
        )}
        <div className="min-w-0">
          <h2 className="display line-clamp-3 text-2xl [overflow-wrap:anywhere]">
            {title}
          </h2>
          <p className="mt-1 text-muted">
            <span className="sr-only">{formatDateTime(date)}</span>
            <span aria-hidden>{day && formatDayAndTime(day)}</span>
          </p>
        </div>
      </div>
      {!isPreviousMeeting && (
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button onClick={handleClick}>{buttonText}</Button>
          <Button variant="outline" onClick={() => copyLink(link)}>
            <Copy className="size-[18px]" aria-hidden />
            Copy link
          </Button>
        </div>
      )}
    </article>
  );
};

export default MeetingCard;
