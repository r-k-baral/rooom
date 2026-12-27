'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import { StreamVideoClient, StreamVideo } from '@stream-io/video-react-sdk';
import { useUser } from '@clerk/nextjs';

import { tokenProvider } from '@/actions/stream.actions';
import Loader from '@/components/Loader';
import ErrorMessage from '@/components/ErrorMessage';
import { getDisplayName } from '@/lib/meetings';

const API_KEY = process.env.NEXT_PUBLIC_STREAM_API_KEY;

const StreamVideoProvider = ({ children }: { children: ReactNode }) => {
  const [videoClient, setVideoClient] = useState<StreamVideoClient>();
  const [hasFailed, setHasFailed] = useState(!API_KEY);
  const [attempt, setAttempt] = useState(0);
  const { user } = useUser();
  const userId = user?.id;

  // Clerk replaces the user object often. Only a different user may reconnect.
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    if (!userId || !API_KEY) return;

    let isActive = true;
    const client = new StreamVideoClient({
      apiKey: API_KEY,
      // One attempt already reconnects for 15 seconds. The default of 5 would
      // hide a broken service from the user for more than a minute.
      options: { maxConnectUserRetries: 1 },
    });

    client
      .connectUser(
        {
          id: userId,
          name: getDisplayName(userRef.current),
          image: userRef.current?.imageUrl,
        },
        tokenProvider,
      )
      .catch((error) => {
        console.error('Could not connect to Stream', error);
        if (isActive) setHasFailed(true);
      });

    setVideoClient(client);

    return () => {
      isActive = false;
      setVideoClient(undefined);
      client.disconnectUser().catch(() => {
        // It never connected, so there is nothing to close.
      });
    };
  }, [userId, attempt]);

  if (hasFailed) {
    return (
      <div className="wall flex-center min-h-dvh p-5">
        <ErrorMessage
          title="The meeting service is not available"
          description="We could not connect you to video meetings. Check your internet connection and try again."
          onRetry={
            API_KEY
              ? () => {
                  setHasFailed(false);
                  setAttempt((n) => n + 1);
                }
              : undefined
          }
        />
      </div>
    );
  }

  if (!videoClient) return <Loader />;

  return <StreamVideo client={videoClient}>{children}</StreamVideo>;
};

export default StreamVideoProvider;
