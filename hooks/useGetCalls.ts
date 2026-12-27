import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { Call, useStreamVideoClient } from '@stream-io/video-react-sdk';

import { isPreviousCall } from '@/lib/meetings';

export const useGetCalls = () => {
  const { user } = useUser();
  const userId = user?.id;
  const client = useStreamVideoClient();
  const [calls, setCalls] = useState<Call[]>([]);
  const [nextPage, setNextPage] = useState<string>();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  // Only the newest request may change the list
  const latestRequest = useRef(0);

  const loadCalls = useCallback(
    async (next?: string) => {
      if (!client || !userId) return;

      const request = ++latestRequest.current;
      setIsLoading(true);
      setHasError(false);

      try {
        // https://getstream.io/video/docs/react/guides/querying-calls/#filters
        const response = await client.queryCalls({
          sort: [{ field: 'starts_at', direction: -1 }],
          filter_conditions: {
            starts_at: { $exists: true },
            $or: [
              { created_by_user_id: userId },
              { members: { $in: [userId] } },
            ],
          },
          next,
        });
        if (request !== latestRequest.current) return;

        setCalls((current) =>
          next ? [...current, ...response.calls] : response.calls,
        );
        setNextPage(response.next || undefined);
      } catch (error) {
        console.error(error);
        if (request === latestRequest.current) setHasError(true);
      } finally {
        if (request === latestRequest.current) setIsLoading(false);
      }
    },
    [client, userId],
  );

  useEffect(() => {
    loadCalls();
    return () => {
      latestRequest.current++;
    };
  }, [loadCalls]);

  const { endedCalls, upcomingCalls } = useMemo(
    () => ({
      endedCalls: calls.filter((call) => isPreviousCall(call)),
      // Calls arrive newest first; the next meeting should be on top
      upcomingCalls: calls.filter((call) => !isPreviousCall(call)).reverse(),
    }),
    [calls],
  );

  return {
    calls,
    endedCalls,
    upcomingCalls,
    isLoading,
    hasError,
    hasMore: !!nextPage,
    loadMore: () => loadCalls(nextPage),
    retry: () => loadCalls(calls.length > 0 ? nextPage : undefined),
  };
};
