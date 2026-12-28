'use client';
import { useEffect, useState } from 'react';
import {
  DeviceSettings,
  VideoPreview,
  useCall,
  useCallStateHooks,
} from '@stream-io/video-react-sdk';

import Alert from './Alert';
import { Button } from './ui/button';
import { formatDateTime } from '@/lib/meetings';

// setTimeout can't wait longer than this
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

const MeetingSetup = ({ onJoined }: { onJoined: () => void }) => {
  // https://getstream.io/video/docs/react/guides/call-and-participant-state/#call-state
  const { useCallEndedAt, useCallStartsAt } = useCallStateHooks();
  const startsAt = useCallStartsAt()?.getTime();
  const hasEnded = !!useCallEndedAt();
  const [now, setNow] = useState(() => Date.now());
  const isTooEarly = !!startsAt && startsAt > now;

  // Opens the setup screen by itself when the start time comes
  useEffect(() => {
    if (!isTooEarly) return;
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(Math.max(startsAt - Date.now(), 0) + 50, MAX_TIMEOUT_MS),
    );
    return () => clearTimeout(timer);
  }, [isTooEarly, startsAt, now]);

  if (hasEnded)
    return (
      <Alert title="The host has ended the meeting" />
    );

  if (isTooEarly)
    return (
      <Alert
        title="Your meeting has not started yet"
        description={`It is scheduled for ${formatDateTime(new Date(startsAt))}. This page opens by itself when it starts.`}
      />
    );

  return <DeviceSetup onJoined={onJoined} />;
};

const DeviceSetup = ({ onJoined }: { onJoined: () => void }) => {
  const call = useCall();

  if (!call) {
    throw new Error('MeetingSetup must be used within a StreamCall component.');
  }

  // https://getstream.io/video/docs/react/ui-cookbook/replacing-call-controls/
  const [isMicCamOff, setIsMicCamOff] = useState(false);
  const [deviceError, setDeviceError] = useState(false);
  const [joinError, setJoinError] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    let isActive = true;
    const devices = [call.camera, call.microphone];

    Promise.allSettled(
      devices.map((device) => (isMicCamOff ? device.disable() : device.enable())),
    ).then((results) => {
      if (!isActive) return;
      setDeviceError(
        !isMicCamOff && results.some(({ status }) => status === 'rejected'),
      );
    });

    return () => {
      isActive = false;
    };
  }, [isMicCamOff, call]);

  const join = async () => {
    setIsJoining(true);
    setJoinError(false);
    try {
      await call.join();
      onJoined();
    } catch (error) {
      console.error('Could not join the call', error);
      setJoinError(true);
      setIsJoining(false);
    }
  };

  return (
    <div className="wall flex min-h-dvh w-full flex-col items-center justify-center gap-7 p-5">
      <h1 className="display text-center text-[34px] sm:text-5xl">
        Check your camera
      </h1>
      {/* The frame is the O of the sign, opened up */}
      <div className="plate setup-preview w-full max-w-[600px] rounded-[28px] p-3 sm:rounded-[36px] sm:p-4">
        <VideoPreview />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input
            type="checkbox"
            className="size-5 accent-accent"
            checked={isMicCamOff}
            onChange={(e) => setIsMicCamOff(e.target.checked)}
          />
          Join with mic and camera off
        </label>
        <DeviceSettings />
      </div>
      {deviceError && (
        <p
          role="alert"
          className="max-w-[560px] border border-accent p-4 text-center font-medium text-on-wall"
        >
          We can&apos;t use your camera or microphone. Allow them in your browser
          settings and reload the page, or join with both switched off.
        </p>
      )}
      {joinError && (
        <p
          role="alert"
          className="max-w-[560px] border border-accent p-4 text-center font-medium text-on-wall"
        >
          Could not join the meeting. Check your internet connection and try
          again.
        </p>
      )}
      <Button
        variant="light"
        className="min-w-[200px]"
        onClick={join}
        disabled={isJoining}
      >
        {isJoining ? 'Joining...' : 'Join meeting'}
      </Button>
    </div>
  );
};

export default MeetingSetup;
