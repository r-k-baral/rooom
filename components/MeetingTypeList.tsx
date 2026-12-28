'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStreamVideoClient } from '@stream-io/video-react-sdk';
import ReactDatePicker from 'react-datepicker';
import { CalendarPlus, Disc, Link2, Video } from 'lucide-react';

import HomeCard from './HomeCard';
import MeetingModal from './MeetingModal';
import Loader from './Loader';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { useToast } from './ui/use-toast';
import { useCopyLink } from '@/hooks/useCopyLink';
import {
  createCall,
  getMeetingLink,
  getMeetingPath,
  parseMeetingInput,
} from '@/lib/meetings';

// The calendar opens inside the dialog, which may have to scroll to show it
const showCalendar = () =>
  requestAnimationFrame(() =>
    document
      .querySelector('.react-datepicker')
      ?.scrollIntoView({ block: 'nearest' }),
  );

type OpenDialog = 'schedule' | 'scheduled' | 'join' | 'instant';

const MeetingTypeList = ({ onScheduled }: { onScheduled?: () => void }) => {
  const router = useRouter();
  const client = useStreamVideoClient();
  const { toast } = useToast();
  const copyLink = useCopyLink();

  const [openDialog, setOpenDialog] = useState<OpenDialog>();
  const [description, setDescription] = useState('');
  const [startsAt, setStartsAt] = useState<Date | null>(null);
  const [joinInput, setJoinInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [scheduledId, setScheduledId] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  // State updates too late to stop a fast second click
  const isCreating = useRef(false);

  if (!client) return <Loader />;

  // Every dialog starts empty, so nothing is left over from the last meeting
  const open = (dialog: OpenDialog) => {
    setDescription('');
    setStartsAt(new Date(Date.now() + 15 * 60 * 1000));
    setJoinInput('');
    setJoinError('');
    setOpenDialog(dialog);
  };
  const close = () => setOpenDialog(undefined);

  const createMeeting = async (start: Date, text: string) => {
    if (isCreating.current) return;
    isCreating.current = true;
    setIsBusy(true);
    try {
      const id = crypto.randomUUID();
      await createCall(client, id, start, text);
      return id;
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to create the meeting',
        description: 'Please try again.',
      });
    } finally {
      isCreating.current = false;
      setIsBusy(false);
    }
  };

  const startInstantMeeting = async () => {
    const id = await createMeeting(new Date(), 'Instant Meeting');
    if (id) router.push(getMeetingPath(id));
  };

  const scheduleMeeting = async () => {
    if (!startsAt) {
      toast({ title: 'Please select a date and time' });
      return;
    }
    if (startsAt.getTime() <= Date.now()) {
      toast({ title: 'Please select a time in the future' });
      return;
    }
    const id = await createMeeting(
      startsAt,
      description.trim() || 'Scheduled Meeting',
    );
    if (!id) return;
    setScheduledId(id);
    onScheduled?.();
    setOpenDialog('scheduled');
  };

  const joinMeeting = () => {
    const path = parseMeetingInput(joinInput);
    if (!path) {
      setJoinError('Enter a meeting ID or an invite link from this site.');
      return;
    }
    router.push(path);
  };

  return (
    <section aria-label="Meetings"
      className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-12">
      <HomeCard
        isMain
        icon={Video}
        title="New meeting"
        description="Start an instant meeting"
        handleClick={() => open('instant')}
      />
      <div>
        <HomeCard
          icon={Link2}
          title="Join meeting"
          description="Use an invitation link or a meeting ID"
          handleClick={() => open('join')}
        />
        <HomeCard
          icon={CalendarPlus}
          title="Schedule meeting"
          description="Pick a day and send the link"
          handleClick={() => open('schedule')}
        />
        <HomeCard
          icon={Disc}
          title="View recordings"
          description="Watch past meetings again"
          handleClick={() => router.push('/recordings')}
        />
      </div>

      <MeetingModal
        isOpen={openDialog === 'schedule'}
        onClose={close}
        title="Schedule a meeting"
        buttonText="Schedule meeting"
        isBusy={isBusy}
        handleClick={scheduleMeeting}
      >
        <div className="flex flex-col gap-2.5">
          <label
            htmlFor="meeting-description"
            className="font-medium"
          >
            Add a description
          </label>
          <Textarea
            id="meeting-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex w-full flex-col gap-2.5">
          <label
            htmlFor="meeting-start"
            className="font-medium"
          >
            Date and time
          </label>
          <ReactDatePicker
            id="meeting-start"
            selected={startsAt}
            onChange={(date: Date | null) => setStartsAt(date)}
            minDate={new Date()}
            autoComplete="off"
            showTimeSelect
            timeFormat="h:mm aa"
            timeIntervals={15}
            timeCaption="Time"
            onCalendarOpen={showCalendar}
            dateFormat="MMMM d, yyyy h:mm aa"
            className="h-12 w-full border border-muted bg-surface px-3 text-base text-ink"
            wrapperClassName="w-full"
          />
        </div>
      </MeetingModal>

      <MeetingModal
        isOpen={openDialog === 'scheduled'}
        onClose={close}
        title="Meeting created"
        handleClick={() => copyLink(getMeetingLink(scheduledId))}
        buttonText="Copy meeting link"
      >
        <p>Send this link to your guests. They sign in and join from it.</p>
        <p className="border border-line p-3 text-muted [overflow-wrap:anywhere]">
          {scheduledId && getMeetingLink(scheduledId)}
        </p>
      </MeetingModal>

      <MeetingModal
        isOpen={openDialog === 'join'}
        onClose={close}
        title="Join a meeting"
        buttonText="Join meeting"
        handleClick={joinMeeting}
      >
        <div className="flex flex-col gap-2.5">
          <Input
            aria-label="Meeting link or ID"
            aria-invalid={!!joinError}
            aria-describedby={joinError ? 'join-error' : undefined}
            placeholder="Meeting link or ID"
            value={joinInput}
            onChange={(e) => {
              setJoinInput(e.target.value);
              setJoinError('');
            }}
          />
          {joinError && (
            <p id="join-error" role="alert" className="font-medium text-danger">
              {joinError}
            </p>
          )}
        </div>
      </MeetingModal>

      <MeetingModal
        isOpen={openDialog === 'instant'}
        onClose={close}
        title="Start an instant meeting"
        buttonText="Start meeting"
        isBusy={isBusy}
        handleClick={startInstantMeeting}
      >
        <p>Your room opens now. You can check your camera before you join.</p>
      </MeetingModal>
    </section>
  );
};

export default MeetingTypeList;
