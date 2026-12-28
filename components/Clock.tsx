'use client';

import { useEffect, useState } from 'react';

// Runs in the browser, so it shows the visitor's own time zone.
const Clock = () => {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-[108px] sm:min-h-[132px]">
      {now && (
        <>
          <p className="display text-[56px] tabular-nums leading-none sm:text-[80px]">
            {now.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
          <p className="mt-3 text-lg text-blush">
            {now.toLocaleDateString('en-US', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </>
      )}
    </div>
  );
};

export default Clock;
