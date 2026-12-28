'use client';

import Link from 'next/link';

import { useGetCalls } from '@/hooks/useGetCalls';
import { formatDateTime, getMeetingPath, getMeetingTitle } from '@/lib/meetings';

const NextMeetings = () => {
  const { upcomingCalls, isLoading, hasError, retry } = useGetCalls();
  const next = upcomingCalls.slice(0, 3);

  return (
    <section className="mt-8 flex flex-1 flex-col">
      <h2 className="border-b border-white/25 pb-3 text-lg font-semibold">
        Next meetings
      </h2>

      {next.map((call) => (
        <Link
          key={call.cid}
          href={getMeetingPath(call.id)}
          className="flex-between gap-5 border-b border-white/25 py-4 transition-colors hover:bg-white/10"
        >
          <span className="min-w-0">
            <span className="line-clamp-2 font-semibold [overflow-wrap:anywhere]">
              {getMeetingTitle(call)}
            </span>
            <span className="mt-0.5 block text-blush">
              {formatDateTime(call.state.startsAt)}
            </span>
          </span>
          <span className="shrink-0 font-semibold underline underline-offset-4">
            Open
          </span>
        </Link>
      ))}

      {next.length === 0 && (
        <div className="py-5 text-blush">
          {isLoading && <p role="status">Loading your meetings...</p>}
          {hasError && (
            <p role="alert">
              Your meetings could not be loaded.{' '}
              <button
                type="button"
                onClick={retry}
                className="min-h-6 font-semibold text-white underline underline-offset-4"
              >
                Load again
              </button>
            </p>
          )}
          {!isLoading && !hasError && (
            <p>Nothing is planned. Schedule a meeting and it will show here.</p>
          )}
        </div>
      )}

      {upcomingCalls.length > 3 && (
        <Link
          href="/upcoming"
          className="mt-5 self-start py-1 font-semibold underline underline-offset-4"
        >
          See all upcoming
        </Link>
      )}
    </section>
  );
};

export default NextMeetings;
