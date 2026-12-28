'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCall, useCallStateHooks } from '@stream-io/video-react-sdk';

import { Button } from './ui/button';
import { useToast } from './ui/use-toast';

const EndCallButton = () => {
  const call = useCall();
  const router = useRouter();
  const { toast } = useToast();
  const [isEnding, setIsEnding] = useState(false);

  if (!call)
    throw new Error('EndCallButton must be used within a StreamCall component.');

  // https://getstream.io/video/docs/react/guides/call-and-participant-state/#participant-state-3
  const { useLocalParticipant } = useCallStateHooks();
  const localParticipant = useLocalParticipant();

  const isMeetingOwner =
    localParticipant &&
    call.state.createdBy &&
    localParticipant.userId === call.state.createdBy.id;

  if (!isMeetingOwner) return null;

  const endCall = async () => {
    setIsEnding(true);
    try {
      await call.endCall();
      router.push('/');
    } catch (error) {
      console.error('Could not end the meeting', error);
      toast({
        title: 'Could not end the meeting',
        description: 'Please try again.',
      });
      setIsEnding(false);
    }
  };

  return (
    <Button
      onClick={endCall}
      disabled={isEnding}
      size="sm"
      className="border border-pale bg-transparent text-white hover:bg-alert max-[479px]:px-2 lg:ml-6"
    >
      {isEnding ? (
        'Ending...'
      ) : (
        <>
          <span className="max-lg:hidden">End meeting for everyone</span>
          <span className="lg:hidden">End for all</span>
        </>
      )}
    </Button>
  );
};

export default EndCallButton;
