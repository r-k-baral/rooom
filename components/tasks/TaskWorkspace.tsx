'use client';

import { FormEvent, useState } from 'react';
import { Columns3, List, Search, SlidersHorizontal } from 'lucide-react';

import ErrorMessage from '../ErrorMessage';
import Loader from '../Loader';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import OpenedTask from './OpenedTask';
import TaskBoard from './TaskBoard';
import TaskItem from './TaskItem';
import { useTasks } from '@/hooks/useTasks';
import {
  getColumn,
  groupByDay,
  LIMITS,
  newTask,
  PRIORITIES,
  Task,
  TaskFields,
} from '@/lib/tasks';
import { cn } from '@/lib/utils';

const VIEWS = [
  { value: 'list', label: 'List', icon: List },
  { value: 'board', label: 'Board', icon: Columns3 },
] as const;
type View = (typeof VIEWS)[number]['value'];

const VIEW_KEY = 'room-task-view';
const NO_FILTER = { text: '', priority: '', label: '', role: '' };

const ROLES = [
  { value: '', label: 'Everyone' },
  { value: 'mine', label: 'My work' },
  { value: 'given', label: 'Given to others' },
  { value: 'received', label: 'Given to me' },
];

const getSavedView = (): View =>
  typeof window !== 'undefined' && localStorage.getItem(VIEW_KEY) === 'board'
    ? 'board'
    : 'list';

const TaskWorkspace = () => {
  const store = useTasks();
  const { tasks, today, hasError, retry, add, setStatus } = store;
  const [view, setView] = useState(getSavedView);
  const [filter, setFilter] = useState(NO_FILTER);
  const [title, setTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  // A task to change, or the start of a new one
  const [opened, setOpened] = useState<Task | TaskFields>();

  if (hasError)
    return <ErrorMessage title="Could not load your tasks" onRetry={retry} />;
  if (!tasks) return <Loader />;

  const labels = [...new Set(tasks.map(({ label }) => label).filter(Boolean))].sort();
  const words = filter.text.trim().toLowerCase();
  const isFiltered = !!(words || filter.priority || filter.label || filter.role);
  const shown = tasks.filter(
    (task) =>
      (!filter.priority || task.priority === filter.priority) &&
      (!filter.label || task.label === filter.label) &&
      (!filter.role ||
        (filter.role === 'mine' ? task.role !== 'given' : task.role === filter.role)) &&
      [task.title, task.notes, task.label, ...task.checklist.map(({ text }) => text)]
        .join('\n')
        .toLowerCase()
        .includes(words),
  );
  const done = getColumn(shown, 'done');

  const changeView = (value: View) => {
    setView(value);
    localStorage.setItem(VIEW_KEY, value);
  };

  const onCreated = () => {
    setTitle('');
    // The new task must be visible
    setFilter(NO_FILTER);
  };

  const quickAdd = async (event: FormEvent) => {
    event.preventDefault();
    if (isAdding || !title.trim()) return;
    setIsAdding(true);
    if (await add(newTask(today, title))) onCreated();
    setIsAdding(false);
  };

  const itemProps = { today, onOpen: setOpened, onStatus: setStatus };

  return (
    <>
      <form onSubmit={quickAdd} className="mb-6 flex flex-wrap gap-3">
        <Input
          aria-label="New task"
          placeholder="Add a task for today and press Enter"
          autoComplete="off"
          maxLength={LIMITS.title}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-w-0 flex-[1_1_260px]"
        />
        <Button type="submit" disabled={isAdding}>
          {isAdding ? 'Saving...' : 'Add task'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpened(newTask(today, title))}
        >
          <SlidersHorizontal className="size-[18px]" aria-hidden />
          Add with details
        </Button>
      </form>

      <div className="mb-8 flex flex-wrap items-center gap-3 border-y border-line py-3">
        <div role="group" aria-label="View" className="flex border border-primary">
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => changeView(value)}
              className={cn(
                'flex h-[46px] items-center gap-2 px-4 font-semibold transition-colors',
                view === value ? 'bg-primary text-on-primary' : 'text-primary hover:bg-soft',
              )}
            >
              <Icon className="size-[18px]" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        <div className="relative min-w-0 flex-[1_1_160px] max-sm:basis-full">
          <Search
            className="pointer-events-none absolute left-3 top-3.5 size-5 text-muted"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Search tasks"
            placeholder="Search"
            value={filter.text}
            onChange={(e) => setFilter({ ...filter, text: e.target.value })}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Priority"
          className="flex-[0_1_150px] max-sm:flex-1"
          options={[{ value: '', label: 'All priorities' }, ...PRIORITIES]}
          value={filter.priority}
          onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
        />
        {tasks.some(({ role }) => role !== 'own') && (
          <Select
            aria-label="Person"
            className="flex-[0_1_150px] max-sm:flex-1"
            options={ROLES}
            value={filter.role}
            onChange={(e) => setFilter({ ...filter, role: e.target.value })}
          />
        )}
        {labels.length > 0 && (
          <Select
            aria-label="Label"
            className="flex-[0_1_150px] max-sm:flex-1"
            options={[
              { value: '', label: 'All labels' },
              ...labels.map((label) => ({ value: label, label })),
            ]}
            value={filter.label}
            onChange={(e) => setFilter({ ...filter, label: e.target.value })}
          />
        )}
      </div>

      {shown.length === 0 && isFiltered && (
        <div className="flex flex-col items-start gap-4 py-6">
          <p className="text-lg text-muted">No task matches your search.</p>
          <Button variant="outline" onClick={() => setFilter(NO_FILTER)}>
            Show all tasks
          </Button>
        </div>
      )}
      {shown.length === 0 && !isFiltered && view === 'list' && (
        <p className="py-6 text-lg text-muted">
          You have no tasks yet. Write the first one above.
        </p>
      )}

      {view === 'board' && !(isFiltered && shown.length === 0) && (
        <TaskBoard tasks={shown} {...itemProps} />
      )}
      {view === 'list' && (
        <div className="flex flex-col gap-10">
          {groupByDay(shown, today).map((group) => (
            <section key={group.title}>
              <h2 className="mb-2 flex items-baseline gap-3 border-b-2 border-primary pb-2">
                <span
                  className={cn('display text-2xl', group.title === 'Late' && 'text-danger')}
                >
                  {group.title}
                </span>
                <span className="text-muted">{group.items.length}</span>
              </h2>
              {group.items.map((task) => (
                <TaskItem key={task.id} task={task} {...itemProps} />
              ))}
            </section>
          ))}
          {done.length > 0 && (
            <details open={isFiltered || undefined}>
              <summary className="min-h-11 cursor-pointer border-b-2 border-primary pb-2">
                <span className="display ml-1 text-2xl">Done</span>
                <span className="ml-3 text-muted">{done.length}</span>
              </summary>
              {done.map((task) => (
                <TaskItem key={task.id} task={task} {...itemProps} />
              ))}
            </details>
          )}
        </div>
      )}

      {opened && (
        <OpenedTask
          store={store}
          opened={opened}
          onCreated={onCreated}
          onClose={() => setOpened(undefined)}
        />
      )}
    </>
  );
};

export default TaskWorkspace;
