'use client';
import { useState } from 'react';
import {
  CallControls,
  CallParticipantsList,
  CallStatsButton,
  CallingState,
  PaginatedGridLayout,
  SpeakerLayout,
  useCall,
  useCallStateHooks,
} from '@stream-io/video-react-sdk';
import { useRouter } from 'next/navigation';
import { Users, LayoutList, NotebookPen } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import Alert from './Alert';
import ErrorMessage from './ErrorMessage';
import Loader from './Loader';
import EndCallButton from './EndCallButton';
import MeetingNotes from './notes/MeetingNotes';
import { useIsNarrow } from '@/hooks/useIsNarrow';
import { getMeetingTitle } from '@/lib/meetings';

type CallLayoutType = 'grid' | 'speaker-left' | 'speaker-right';

const LAYOUTS: { value: CallLayoutType; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'speaker-left', label: 'Speaker on the left' },
  { value: 'speaker-right', label: 'Speaker on the right' },
];

const MeetingRoom = () => {
  const call = useCall();
  const router = useRouter();
  const isNarrow = useIsNarrow();
  const [layout, setLayout] = useState<CallLayoutType>('speaker-left');
  const [panel, setPanel] = useState<'people' | 'notes'>();
  const { useCallCallingState, useCallEndedAt } = useCallStateHooks();
  const hasEnded = !!useCallEndedAt();

  // for more detail about types of CallingState see: https://getstream.io/video/docs/react/ui-cookbook/ringing-call/#incoming-call-panel
  const callingState = useCallCallingState();

  if (hasEnded) {
    return <Alert title="The meeting has ended" />;
  }

  switch (callingState) {
    case CallingState.LEFT:
      return <Alert title="You have left the meeting" />;
    case CallingState.RECONNECTING_FAILED:
      return (
        <div className="wall flex-center min-h-dvh p-5">
          <ErrorMessage
            title="The connection to the meeting was lost"
            description="Check your internet connection and join again."
            onRetry={() => window.location.reload()}
          />
        </div>
      );
    case CallingState.JOINED:
    case CallingState.JOINING:
    case CallingState.RECONNECTING:
    case CallingState.MIGRATING:
    case CallingState.OFFLINE:
      break;
    default:
      return <Loader />;
  }

  // A personal room has its owner's ID. It is used again, so it never ends.
  const isPersonalRoom = !!call && call.id === call.state.createdBy?.id;

  const togglePanel = (name: 'people' | 'notes') =>
    setPanel((current) => (current === name ? undefined : name));

  const getBarPosition = () => {
    if (isNarrow) return 'bottom';
    return layout === 'speaker-right' ? 'left' : 'right';
  };

  return (
    <section className="flex h-dvh w-full flex-col overflow-hidden bg-night text-white">
      {callingState !== CallingState.JOINED && (
        <p role="status" className="bg-accent p-2 text-center font-semibold text-on-accent">
          Connection lost. Reconnecting...
        </p>
      )}
      <div className="relative flex min-h-0 w-full flex-1 overflow-hidden items-center justify-center p-2 md:pt-4">
        <div className="flex size-full min-w-0 max-w-[1400px] items-center">
          {layout === 'grid' ? (
            <PaginatedGridLayout />
          ) : (
            <SpeakerLayout participantsBarPosition={getBarPosition()} />
          )}
        </div>
        {panel && (
          <div className="show-block h-full max-lg:absolute max-lg:inset-0 max-lg:z-10 max-lg:max-w-none lg:ml-2">
            {panel === 'people' && (
              <CallParticipantsList onClose={() => setPanel(undefined)} />
            )}
            {panel === 'notes' && call && (
              <MeetingNotes
                meetingId={call.id}
                title={getMeetingTitle(call)}
                onClose={() => setPanel(undefined)}
              />
            )}
          </div>
        )}
      </div>
      <div className="meeting-controls flex w-full shrink-0 flex-wrap items-center justify-center gap-1.5 bg-call-bar p-2 sm:gap-3 sm:p-3">
        <CallControls onLeave={() => router.push('/')} />

        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Change layout"
            className="flex-center size-11 bg-tile transition-colors hover:bg-tile-hover"
          >
            <LayoutList size={20} className="text-white" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="rounded-none border-accent bg-night p-1 text-white">
            {LAYOUTS.map(({ value, label }) => (
              <DropdownMenuItem key={value} onClick={() => setLayout(value)}
                className="min-h-11 cursor-pointer rounded-none px-4 text-base focus:bg-pale focus:text-on-pale"
              >
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <CallStatsButton />
        <button
          type="button"
          aria-label="Show participants"
          aria-expanded={panel === 'people'}
          onClick={() => togglePanel('people')}
          className="flex-center size-11 bg-tile transition-colors hover:bg-tile-hover"
        >
          <Users size={20} className="text-white" />
        </button>
        <button
          type="button"
          aria-label="Meeting notes"
          aria-expanded={panel === 'notes'}
          onClick={() => togglePanel('notes')}
          className="flex-center size-11 bg-tile transition-colors hover:bg-tile-hover aria-expanded:bg-pale aria-expanded:text-on-pale"
        >
          <NotebookPen size={20} />
        </button>
        {!isPersonalRoom && <EndCallButton />}
      </div>
    </section>
  );
};

export default MeetingRoom;
