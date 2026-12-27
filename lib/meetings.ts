/* eslint-disable camelcase */
import type { Call, StreamVideoClient } from '@stream-io/video-react-sdk';

// Without an end signal, a meeting stays joinable for this long after its start.
const JOINABLE_AFTER_START_MS = 3 * 60 * 60 * 1000;

const MEETING_ID = /^[\w-]+$/;

interface NamedUser {
  username?: string | null;
  fullName?: string | null;
  primaryEmailAddress?: { emailAddress: string } | null;
}

export const getDisplayName = (user?: NamedUser | null) =>
  user?.username ||
  user?.fullName ||
  user?.primaryEmailAddress?.emailAddress.split('@')[0] ||
  'Guest';

export const getMeetingTitle = (call: Call): string =>
  call.state.custom?.description || 'No Description';

export const getMeetingPath = (id: string, isPersonal = false) =>
  `/meeting/${id}${isPersonal ? '?personal=true' : ''}`;

// Uses the address the user is on, so links work on every deployment.
export const getMeetingLink = (id: string, isPersonal = false) => {
  const origin =
    typeof window === 'undefined'
      ? process.env.NEXT_PUBLIC_BASE_URL ?? ''
      : window.location.origin;
  return `${origin}${getMeetingPath(id, isPersonal)}`;
};

/**
 * Turns a meeting ID or an invite link of this site into a path.
 * Returns null for anything else, so other addresses are never opened.
 */
export const parseMeetingInput = (input: string): string | null => {
  const value = input.trim();
  if (MEETING_ID.test(value)) return getMeetingPath(value);

  let url: URL;
  try {
    url = new URL(value, window.location.origin);
  } catch {
    return null;
  }

  const allowed = [window.location.origin, process.env.NEXT_PUBLIC_BASE_URL];
  if (!allowed.some((base) => base?.replace(/\/+$/, '') === url.origin)) {
    return null;
  }

  const id = url.pathname.match(/^\/meeting\/([\w-]+)\/?$/)?.[1];
  return id ? getMeetingPath(id, url.searchParams.has('personal')) : null;
};

export const isPreviousCall = (call: Call, now = Date.now()) => {
  const { endedAt, startsAt, session } = call.state;
  if (endedAt) return true;
  if (session && !session.ended_at && session.participants.length > 0) {
    return false;
  }
  return !!startsAt && startsAt.getTime() + JOINABLE_AFTER_START_MS < now;
};

export const formatDateTime = (date?: Date | string) =>
  date
    ? new Date(date).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '';

/**
 * Creates the meeting, or finds it if it exists, without joining it.
 *
 * The Stream SDK switches the camera and microphone on for a call it creates,
 * unless they were set before. The meeting page opens its own copy of the call,
 * so this one is closed again. Otherwise its camera would stay on.
 */
export const createCall = async (
  client: StreamVideoClient,
  id: string,
  startsAt: Date,
  description: string,
) => {
  const call = client.call('default', id);
  await Promise.all([call.camera.disable(), call.microphone.disable()]);
  try {
    await call.getOrCreate({
      data: { starts_at: startsAt.toISOString(), custom: { description } },
    });
  } finally {
    await leaveCall(call);
  }
};

/**
 * Leaves the call and switches off camera and microphone.
 *
 * Leave first: switching the microphone off during a call makes the Stream SDK
 * open a second microphone stream, to notice people who talk while muted.
 */
export const leaveCall = async (call: Call) => {
  const { callingState } = call.state;
  const stopDevices = () =>
    Promise.allSettled([call.camera.disable(true), call.microphone.disable(true)]);

  if (callingState === 'left') {
    await stopDevices();
    return;
  }

  const leaving = call
    .leave()
    .catch((error) => console.error('Could not leave the call', error));

  if (callingState === 'joining') {
    // The SDK first waits for the join to finish, which may never happen
    call.camera.disable(true).catch(() => {});
    await Promise.race([
      leaving,
      new Promise((resolve) => setTimeout(resolve, 10_000)),
    ]);
  } else {
    await leaving;
  }
  await stopDevices();
};
