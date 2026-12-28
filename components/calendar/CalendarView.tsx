'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  addDays,
  addMonths,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Video } from 'lucide-react';

import ErrorMessage from '../ErrorMessage';
import OpenedTask from '../tasks/OpenedTask';
import TaskItem from '../tasks/TaskItem';
import { Button } from '../ui/button';
import { useGetCalls } from '@/hooks/useGetCalls';
import { useTasks } from '@/hooks/useTasks';
import { getMeetingPath, getMeetingTitle, isPreviousCall } from '@/lib/meetings';
import { newTask, parseDay, Task, TaskFields, toDay } from '@/lib/tasks';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS = 6;
const SHOWN_IN_DAY = 3;

const formatTime = (date?: Date) =>
  date?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const CalendarView = () => {
  const store = useTasks();
  const { tasks = [], today } = store;
  const list = useGetCalls();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [day, setDay] = useState(today);
  const [opened, setOpened] = useState<Task | TaskFields>();

  const first = startOfWeek(month, { weekStartsOn: 1 });
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(first, i));

  // Meetings arrive in parts, the newest first. Loads until this month is complete.
  const { calls, hasMore, isLoading, hasError, loadMore } = list;
  const oldest = calls.at(-1)?.state.startsAt;
  const isIncomplete = hasMore && !isLoading && !hasError && (!oldest || oldest > first);
  useEffect(() => {
    if (isIncomplete) loadMore();
    // Only a new part may start the next request
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIncomplete, calls.length]);

  const getMeetings = (date: string) =>
    calls
      .filter(({ state }) => state.startsAt && toDay(state.startsAt) === date)
      .reverse();
  const getDayTasks = (date: string) =>
    tasks.filter(({ dueDate }) => dueDate === date);

  const showMonth = (date: Date) => {
    setMonth(startOfMonth(date));
    setDay(isSameMonth(date, parseDay(today)) ? today : toDay(startOfMonth(date)));
  };

  const meetings = getMeetings(day);
  const dayTasks = getDayTasks(day);
  const iconButton = 'flex-center size-12 text-primary transition-colors hover:bg-soft';

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 aria-live="polite" className="display mr-auto text-2xl sm:text-3xl">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex border border-primary">
          <button
            type="button"
            aria-label="Month before"
            onClick={() => showMonth(addMonths(month, -1))}
            className={iconButton}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => showMonth(new Date())}
            className="border-x border-primary px-4 font-semibold text-primary hover:bg-soft"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => showMonth(addMonths(month, 1))}
            className={iconButton}
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      </div>

      {(store.hasError || hasError) && (
        <div className="mb-6">
          <ErrorMessage
            title={
              store.hasError
                ? 'Could not load your tasks'
                : 'Could not load your meetings'
            }
            onRetry={store.hasError ? store.retry : list.retry}
          />
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="grid grid-cols-7 border-l border-t border-line">
            {WEEKDAYS.map((name) => (
              <p
                key={name}
                className="border-b border-r border-line bg-soft/50 py-2 text-center text-[15px] font-semibold"
              >
                {name}
              </p>
            ))}
            {days.map((date) => {
              const key = toDay(date);
              const items = [
                ...getMeetings(key).map((call) => ({
                  id: call.cid,
                  text: getMeetingTitle(call),
                  isMeeting: true,
                  isDone: false,
                })),
                ...getDayTasks(key).map((task) => ({
                  id: task.id,
                  text: task.title,
                  isMeeting: false,
                  isDone: task.status === 'done',
                })),
              ];
              const name = date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              });

              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={key === day}
                  aria-label={`${name}, ${items.length} ${items.length === 1 ? 'entry' : 'entries'}`}
                  onClick={() => setDay(key)}
                  className={cn(
                    'flex min-h-[58px] min-w-0 flex-col items-stretch gap-1 border-b border-r border-line p-1.5 text-left transition-colors lg:min-h-[118px]',
                    key === day ? 'bg-soft' : 'hover:bg-soft/50',
                    !isSameMonth(date, month) && 'text-muted',
                  )}
                >
                  <span
                    className={cn(
                      'flex-center size-7 text-[15px] font-semibold tabular-nums max-lg:self-center',
                      key === today && 'bg-primary text-on-primary',
                    )}
                  >
                    {date.getDate()}
                  </span>
                  {/* Small screens only show how much there is */}
                  {items.length > 0 && (
                    <span className="self-center text-xs font-semibold text-primary lg:hidden">
                      {items.length}
                    </span>
                  )}
                  {items.slice(0, SHOWN_IN_DAY).map((item) => (
                    <span
                      key={item.id}
                      className={cn(
                        'truncate px-1.5 text-sm max-lg:hidden',
                        item.isMeeting ? 'bg-primary text-on-primary' : 'bg-accent/30 text-ink',
                        item.isDone && 'line-through',
                      )}
                    >
                      {item.text}
                    </span>
                  ))}
                  {items.length > SHOWN_IN_DAY && (
                    <span className="px-1.5 text-sm font-semibold max-lg:hidden">
                      {items.length - SHOWN_IN_DAY} more
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex flex-wrap gap-x-5 text-muted max-lg:hidden">
            <span className="flex items-center gap-2">
              <span className="size-3 bg-primary" /> Meeting
            </span>
            <span className="flex items-center gap-2">
              <span className="size-3 bg-accent" /> Task
            </span>
          </p>
        </div>

        <section aria-label="Chosen day" className="min-w-0">
          <h2 className="display mb-4 border-b-2 border-primary pb-3 text-2xl">
            {parseDay(day).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </h2>
          {meetings.map((call) => {
            const content = (
              <>
                <Video className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0">
                  <span className="line-clamp-3 text-[17px] font-medium [overflow-wrap:anywhere]">
                    {getMeetingTitle(call)}
                  </span>
                  <span className="text-muted">{formatTime(call.state.startsAt)}</span>
                </span>
              </>
            );
            const row = 'flex gap-3.5 border-b border-line px-3.5 py-3';

            // A meeting that is over cannot be opened
            return isPreviousCall(call) ? (
              <div key={call.cid} className={row}>
                {content}
              </div>
            ) : (
              <Link
                key={call.cid}
                href={getMeetingPath(call.id)}
                className={cn(row, 'transition-colors hover:bg-soft/60')}
              >
                {content}
              </Link>
            );
          })}
          {dayTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              today={today}
              onOpen={setOpened}
              onStatus={store.setStatus}
            />
          ))}
          {meetings.length + dayTasks.length === 0 && (
            <p className="text-muted">
              {isLoading || (!store.tasks && !store.hasError)
                ? 'Loading...'
                : 'Nothing on this day.'}
            </p>
          )}
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => setOpened(newTask(day))}
          >
            <Plus className="size-5" aria-hidden />
            Add a task
          </Button>
        </section>
      </div>

      {opened && (
        <OpenedTask
          store={store}
          opened={opened}
          onClose={() => setOpened(undefined)}
        />
      )}
    </>
  );
};

export default CalendarView;
