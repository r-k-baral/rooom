import { useEffect, useState } from 'react';
import { Call, useStreamVideoClient } from '@stream-io/video-react-sdk';

export const useGetCallById = (id: string) => {
  const [call, setCall] = useState<Call>();
  const [isCallLoading, setIsCallLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const client = useStreamVideoClient();

  useEffect(() => {
    if (!client) return;

    let isActive = true;

    const loadCall = async () => {
      setCall(undefined);
      setHasError(false);
      setIsCallLoading(true);

      try {
        // https://getstream.io/video/docs/react/guides/querying-calls/#filters
        const { calls } = await client.queryCalls({ filter_conditions: { id } });
        if (isActive) setCall(calls[0]);
      } catch (error) {
        console.error(error);
        if (isActive) setHasError(true);
      } finally {
        if (isActive) setIsCallLoading(false);
      }
    };

    loadCall();

    return () => {
      isActive = false;
    };
  }, [client, id, attempt]);

  return { call, isCallLoading, hasError, retry: () => setAttempt((n) => n + 1) };
};
