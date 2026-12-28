'use client';

import { useEffect } from 'react';

import ErrorMessage from '@/components/ErrorMessage';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wall flex-center min-h-dvh p-5">
      <ErrorMessage
        title="Something went wrong"
        description="Please try again. If it keeps happening, reload the page."
        onRetry={reset}
      />
    </div>
  );
}
