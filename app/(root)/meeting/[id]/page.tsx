'use client';

import { useEffect, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { StreamCall, StreamTheme } from '@stream-io/video-react-sdk';
import { useParams } from 'next/navigation';

import { useGetCallById } from '@/hooks/useGetCallById';
import { leaveCall } from '@/lib/meetings';
import Alert from '@/components/Alert';
import ErrorMessage from '@/components/ErrorMessage';
import Loader from '@/components/Loader';
import MeetingSetup from '@/components/MeetingSetup';
import MeetingRoom from '@/components/MeetingRoom';

const MeetingPage = () => {
  const { id } = useParams<{ id: string }>();
  const { isLoaded, user } = useUser();
  const { call, isCallLoading, hasError, retry } = useGetCallById(id);
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // However the visitor leaves this page, the call and the devices are closed.
  // The short delay is for React's development mode, which mounts twice.
  useEffect(() => {
    if (!call) return;
    clearTimeout(leaveTimer.current);
    return () => {
      leaveTimer.current = setTimeout(() => leaveCall(call), 0);
    };
  }, [call]);

  if (!isLoaded || isCallLoading) return <Loader />;

  if (hasError) {
    return (
      <div className="wall flex-center min-h-dvh p-5">
        <ErrorMessage
          title="Could not load the meeting"
          description="Check your internet connection and try again."
          onRetry={retry}
        />
      </div>
    );
  }

  if (!call) return <Alert title="Meeting not found" />;

  // get more info about custom call type:  https://getstream.io/video/docs/react/guides/configuring-call-types/
  const notAllowed =
    call.type === 'invited' &&
    (!user || !call.state.members.find((m) => m.user.id === user.id));

  if (notAllowed) {
    return <Alert title="You are not allowed to join this meeting" />;
  }

  return (
    <div className="min-h-screen w-full">
      <StreamCall call={call}>
        <StreamTheme>
          {isSetupComplete ? (
            <MeetingRoom />
          ) : (
            <MeetingSetup onJoined={() => setIsSetupComplete(true)} />
          )}
        </StreamTheme>
      </StreamCall>
    </div>
  );
};

export default MeetingPage;
