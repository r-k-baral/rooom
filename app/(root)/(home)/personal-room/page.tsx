'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useStreamVideoClient } from '@stream-io/video-react-sdk';
import { useRouter } from 'next/navigation';
import { Copy } from 'lucide-react';

import Loader from '@/components/Loader';
import PageTitle from '@/components/PageTitle';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useCopyLink } from '@/hooks/useCopyLink';
import {
  createCall,
  getDisplayName,
  getMeetingLink,
  getMeetingPath,
} from '@/lib/meetings';

const PersonalRoom = () => {
  const router = useRouter();
  const { user } = useUser();
  const client = useStreamVideoClient();
  const { toast } = useToast();
  const copyLink = useCopyLink();
  const [isStarting, setIsStarting] = useState(false);

  if (!client || !user) return <Loader />;

  const meetingId = user.id;
  const meetingLink = getMeetingLink(meetingId, true);

  const startRoom = async () => {
    setIsStarting(true);
    try {
      // Creates the room the first time, and only opens it after that
      await createCall(client, meetingId, new Date(), 'Personal Room');
      router.push(getMeetingPath(meetingId, true));
    } catch (error) {
      console.error(error);
      toast({
        title: 'Could not start the meeting',
        description: 'Please try again.',
      });
      setIsStarting(false);
    }
  };

  return (
    <>
      <PageTitle>Personal room</PageTitle>
      <div className="grid gap-10 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-center xl:gap-14">
        <div className="plate flex min-h-[230px] min-w-0 flex-col justify-between gap-10 p-6 sm:min-h-[340px] sm:p-9">
          <p className="text-lg font-semibold">Personal room</p>
          <h2 className="display engraved line-clamp-3 text-[40px] [overflow-wrap:anywhere] sm:text-[68px]">
            {getDisplayName(user)}
          </h2>
        </div>
        <div className="flex min-w-0 flex-col gap-7">
          <p className="max-w-[30em] text-lg">
            This room is always yours and its link never changes. Give it to
            people you meet often.
          </p>
          <dl className="border-b border-line">
            <div className="border-t border-line py-4">
              <dt className="font-semibold">Invite link</dt>
              <dd className="mt-1 text-muted [overflow-wrap:anywhere]">
                {meetingLink}
              </dd>
            </div>
            <div className="border-t border-line py-4">
              <dt className="font-semibold">Meeting ID</dt>
              <dd className="mt-1 text-muted [overflow-wrap:anywhere]">
                {meetingId}
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <Button onClick={startRoom} disabled={isStarting}>
              {isStarting ? 'Starting...' : 'Start meeting'}
            </Button>
            <Button variant="outline" onClick={() => copyLink(meetingLink)}>
              <Copy className="size-[18px]" aria-hidden />
              Copy invitation
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default PersonalRoom;
