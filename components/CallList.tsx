'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Call, CallRecording } from '@stream-io/video-react-sdk';

import ErrorMessage from './ErrorMessage';
import Loader from './Loader';
import MeetingCard from './MeetingCard';
import { Button } from './ui/button';
import { useGetCalls } from '@/hooks/useGetCalls';
import { getMeetingLink, getMeetingPath, getMeetingTitle } from '@/lib/meetings';

type CallListType = 'ended' | 'upcoming' | 'recordings';

interface RecordingItem {
  title: string;
  recording: CallRecording;
}

const EMPTY_MESSAGES: Record<CallListType, { title: string; text: string }> = {
  ended: {
    title: 'No previous meetings',
    text: 'A meeting moves here after it has ended.',
  },
  upcoming: {
    title: 'No upcoming meetings',
    text: 'Meetings you schedule are listed here with their link.',
  },
  recordings: {
    title: 'No recordings',
    text: 'Press Record during a meeting. The recording appears here afterwards.',
  },
};

const useRecordings = (calls: Call[], isEnabled: boolean) => {
  const [state, setState] = useState<{
    source?: Call[];
    items: RecordingItem[];
    hasError: boolean;
  }>({ items: [], hasError: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isEnabled) return;
    let isActive = true;

    const load = async () => {
      // One failed meeting must not hide the recordings of the others
      const results = await Promise.allSettled(
        calls.map((call) => call.queryRecordings()),
      );
      if (!isActive) return;

      setState({
        source: calls,
        items: results.flatMap((result, i) =>
          result.status === 'fulfilled'
            ? result.value.recordings.map((recording) => ({
                title: getMeetingTitle(calls[i]),
                recording,
              }))
            : [],
        ),
        hasError: results.some((result) => result.status === 'rejected'),
      });
    };

    load();
    return () => {
      isActive = false;
    };
  }, [calls, isEnabled, attempt]);

  return {
    recordings: state.items,
    hasError: state.hasError,
    isLoading: isEnabled && state.source !== calls,
    retry: () => setAttempt((n) => n + 1),
  };
};

const CallList = ({ type }: { type: CallListType }) => {
  const router = useRouter();
  const list = useGetCalls();
  const recordingList = useRecordings(list.calls, type === 'recordings');

  const isRecordings = type === 'recordings';
  const meetings = type === 'ended' ? list.endedCalls : list.upcomingCalls;
  const count = isRecordings ? recordingList.recordings.length : meetings.length;
  const isLoading = list.isLoading || recordingList.isLoading;

  if (isLoading && count === 0) return <Loader />;

  return (
    <div className="flex flex-col gap-5">
      {list.hasError && (
        <ErrorMessage
          title="Could not load your meetings"
          description="Check your internet connection and try again."
          onRetry={list.retry}
        />
      )}
      {recordingList.hasError && (
        <ErrorMessage
          title="Some recordings could not be loaded"
          onRetry={recordingList.retry}
        />
      )}

      <div>
        {isRecordings
          ? recordingList.recordings.map(({ title, recording }) => (
              <MeetingCard
                key={recording.url}
                title={title}
                date={recording.start_time}
                link={recording.url}
                buttonText="Play"
                handleClick={() =>
                  window.open(recording.url, '_blank', 'noopener,noreferrer')
                }
              />
            ))
          : meetings.map((call) => (
              <MeetingCard
                key={call.cid}
                title={getMeetingTitle(call)}
                date={call.state.startsAt}
                isPreviousMeeting={type === 'ended'}
                link={getMeetingLink(call.id)}
                buttonText="Start"
                handleClick={() => router.push(getMeetingPath(call.id))}
              />
            ))}
      </div>

      {count === 0 && !list.hasError && !recordingList.hasError && (
        <div className="flex flex-col items-start gap-3 border-y border-line py-12">
          <h2 className="display text-3xl">{EMPTY_MESSAGES[type].title}</h2>
          <p className="max-w-[34em] text-muted">{EMPTY_MESSAGES[type].text}</p>
          <Button asChild className="mt-3">
            <Link href="/">Start or schedule a meeting</Link>
          </Button>
        </div>
      )}

      {list.hasMore && !list.hasError && (
        <Button
          variant="outline"
          className="self-start"
          onClick={list.loadMore}
          disabled={isLoading}
        >
          {isLoading ? 'Loading...' : 'Load older meetings'}
        </Button>
      )}
    </div>
  );
};

export default CallList;
