'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const HOURS = ['09:00', '10:00', '11:30', '14:00', '16:00'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const getMonth = (today: Date) => {
  const year = today.getFullYear();
  const lastDay = new Date(year, today.getMonth() + 1, 0).getDate();
  // In the last week of a month there is little left to pick, so show the next one
  const isNext = lastDay - today.getDate() < 7;
  const first = new Date(year, today.getMonth() + (isNext ? 1 : 0), 1);

  return {
    first,
    days: new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(),
    emptyDays: (first.getDay() + 6) % 7,
    lastPastDay: isNext ? 0 : today.getDate(),
  };
};

const pick = (isPicked: boolean) =>
  cn(
    'min-h-11 text-base tabular-nums transition-colors',
    isPicked ? 'bg-primary text-on-primary' : 'enabled:hover:bg-soft',
  );

/** A calendar visitors can press. It creates nothing. */
const SchedulePreview = () => {
  // The date is only known in the browser, in the visitor's time zone
  const [month, setMonth] = useState<ReturnType<typeof getMonth>>();
  const [day, setDay] = useState(0);
  const [hour, setHour] = useState('10:00');

  useEffect(() => {
    const current = getMonth(new Date());
    setMonth(current);
    setDay(current.lastPastDay ? current.lastPastDay + 1 : 12);
  }, []);

  if (!month) return <div className="min-h-[480px] border border-line" />;

  const { first, days, emptyDays, lastPastDay } = month;
  const picked = new Date(first.getFullYear(), first.getMonth(), day);

  return (
    <div className="grid border border-line md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="p-4 sm:p-8">
        <h3 className="display mb-4 text-2xl">
          {first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
        </h3>
        <div className="grid grid-cols-7 text-center">
          {WEEKDAYS.map((name) => (
            <span key={name} className="pb-2 text-sm text-muted">
              {name}
            </span>
          ))}
          {Array.from({ length: days }, (_, i) => i + 1).map((number) => (
            <button
              key={number}
              type="button"
              disabled={number <= lastPastDay}
              aria-pressed={number === day}
              onClick={() => setDay(number)}
              style={number === 1 ? { gridColumnStart: emptyDays + 1 } : undefined}
              className={cn(pick(number === day), 'disabled:text-faint')}
            >
              {number}
            </button>
          ))}
        </div>
        <div className="mt-4 flex border-t border-line pt-4">
          {HOURS.map((time) => (
            <button
              key={time}
              type="button"
              aria-pressed={time === hour}
              onClick={() => setHour(time)}
              className={cn(pick(time === hour), 'flex-1')}
            >
              {time}
            </button>
          ))}
        </div>
      </div>
      <div
        className="flex flex-col bg-panel p-5 text-white sm:p-8"
        aria-live="polite"
      >
        <h3 className="mb-4 text-lg font-semibold">Upcoming</h3>
        <p className="display text-[clamp(26px,2.3vw,36px)]">
          {picked.toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
          , {hour}
        </p>
        <dl className="mt-6 border-t border-white/25">
          {[
            ['Meeting', 'Quarterly review'],
            ['Link', 'Ready to copy'],
            ['Guests', 'Sign in to join'],
          ].map(([name, value]) => (
            <div key={name} className="flex-between gap-4 border-b border-white/25 py-3">
              <dt className="text-pale">{name}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-auto pt-7 text-[15px] text-pale">
          Example. Pick another day or hour to see it change.
        </p>
      </div>
    </div>
  );
};

export default SchedulePreview;
