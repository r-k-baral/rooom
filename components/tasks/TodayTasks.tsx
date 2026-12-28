'use client';

import { useState } from 'react';
import Link from 'next/link';

import ErrorMessage from '../ErrorMessage';
import { Button } from '../ui/button';
import OpenedTask from './OpenedTask';
import TaskItem from './TaskItem';
import { useTasks } from '@/hooks/useTasks';
import { getTodayTasks, Task } from '@/lib/tasks';

// More than this would push the meeting buttons too far down
const TASKS_SHOWN = 6;

/** Shows the work of today. New tasks are made on the Tasks page. */
const TodayTasks = () => {
  const store = useTasks();
  const { tasks, today, hasError, retry, setStatus } = store;
  const [opened, setOpened] = useState<Task>();

  if (hasError)
    return (
      <ErrorMessage
        title="Could not load your tasks"
        description="Your meetings still work. Try again in a moment."
        onRetry={retry}
      />
    );
  if (!tasks) return <p role="status">Loading your tasks...</p>;

  const { open, done } = getTodayTasks(tasks, today);
  const all = [...open, ...done];
  const hidden = all.length - TASKS_SHOWN;

  return (
    <section aria-label="Tasks for today" className="min-w-0">
      {all.length === 0 ? (
        <div className="flex flex-col items-start gap-3 border-y border-line py-10">
          <h2 className="display text-3xl">Nothing planned for today</h2>
          <p className="text-muted">Tasks with the day of today show up here.</p>
          <Button asChild className="mt-3">
            <Link href="/tasks">Plan your tasks</Link>
          </Button>
        </div>
      ) : (
        <>
          <p className="border-b-2 border-primary pb-3 text-lg font-semibold">
            {open.length === 0
              ? 'All done for today'
              : `${done.length} of ${all.length} done`}
          </p>
          {all.slice(0, TASKS_SHOWN).map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              today={today}
              onOpen={setOpened}
              onStatus={setStatus}
            />
          ))}
          <Link
            href="/tasks"
            className="mt-5 inline-block py-1 font-semibold underline underline-offset-4"
          >
            {hidden > 0 ? `All tasks (${hidden} more today)` : 'All tasks'}
          </Link>
        </>
      )}

      {opened && (
        <OpenedTask
          store={store}
          opened={opened}
          onClose={() => setOpened(undefined)}
        />
      )}
    </section>
  );
};

export default TodayTasks;
