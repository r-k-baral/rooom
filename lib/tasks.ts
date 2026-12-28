import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  format,
  getDaysInMonth,
  isValid,
  isWeekend,
  parse,
  setDate,
  startOfMonth,
} from 'date-fns';

export const STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'doing', label: 'In progress' },
  { value: 'done', label: 'Done' },
] as const;

export const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
] as const;

export const REPEATS = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Monday to Friday' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
] as const;

export type TaskRepeat = (typeof REPEATS)[number]['value'];
export type TaskStatus = (typeof STATUSES)[number]['value'];
export type TaskPriority = (typeof PRIORITIES)[number]['value'];

export interface ChecklistItem {
  text: string;
  isDone: boolean;
}

/** The part of a task that its owner can change. */
export interface TaskFields {
  title: string;
  // A day without a time, such as 2026-12-31. Empty if there is none.
  dueDate: string;
  status: TaskStatus;
  priority: TaskPriority;
  label: string;
  notes: string;
  checklist: ChecklistItem[];
  repeat: TaskRepeat;
  // A moment such as 2026-12-31T08:00:00.000Z. Empty if there is none.
  remindAt: string;
  // The person who has to do it. Empty if that is the owner.
  assigneeEmail: string;
}

export interface TaskComment {
  id: string;
  author: string;
  text: string;
  at: string;
}

export interface Task extends TaskFields {
  id: string;
  doneAt?: string;
  // Own work, given to somebody else, or received from somebody else
  role: 'own' | 'given' | 'received';
  ownerName: string;
  assigneeName: string;
  comments: TaskComment[];
}

/** One change can also add the next repeat of a task, or take it back. */
export interface TaskChange {
  task: Task;
  added?: Task;
  removedId?: string;
}

/** Something the user can correct, such as an unknown email address. */
export interface TaskProblem {
  problem: string;
}

export const LIMITS = {
  title: 200,
  label: 30,
  notes: 10_000,
  checklist: 50,
  checklistItem: 200,
  email: 254,
  comment: 2000,
  comments: 200,
};

export const newTask = (dueDate: string, title = ''): TaskFields => ({
  title,
  dueDate,
  status: 'todo',
  priority: 'normal',
  label: '',
  notes: '',
  checklist: [],
  repeat: 'none',
  remindAt: '',
  assigneeEmail: '',
});

export const getFields = (task: TaskFields): TaskFields => ({
  title: task.title,
  dueDate: task.dueDate,
  status: task.status,
  priority: task.priority,
  label: task.label,
  notes: task.notes,
  checklist: task.checklist,
  repeat: task.repeat,
  remindAt: task.remindAt,
  assigneeEmail: task.assigneeEmail,
});

const DAY = 'yyyy-MM-dd';

// The day where the user is, not where the server is
export const toDay = (date: Date) => format(date, DAY);

export const parseDay = (day: string) => parse(day, DAY, new Date());

const nextDay = (day: string, days: number) =>
  toDay(addDays(parseDay(day), days));

export const formatDay = (day: string, today: string) => {
  if (day === today) return 'Today';
  if (day === nextDay(today, 1)) return 'Tomorrow';
  return parseDay(day).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
  });
};

export const isLate = (task: Task, today: string) =>
  task.status !== 'done' && !!task.dueDate && task.dueDate < today;

/** The first day after today on which a repeating task is due again. */
export const getNextDay = (
  day: string,
  repeat: TaskRepeat,
  today: string,
  // Keeps the 31st, also after a shorter month
  dayOfMonth: number,
) => {
  const start = parseDay(day);
  const latest = parseDay(day > today ? day : today);

  if (repeat === 'monthly') {
    const months = differenceInCalendarMonths(latest, start);
    for (let i = Math.max(months, 1); ; i++) {
      const month = addMonths(startOfMonth(start), i);
      const next = setDate(month, Math.min(dayOfMonth, getDaysInMonth(month)));
      if (next > latest) return toDay(next);
    }
  }
  if (repeat === 'weekly') {
    const weeks = Math.floor(differenceInCalendarDays(latest, start) / 7) + 1;
    return toDay(addDays(start, weeks * 7));
  }
  const isSkipped = (date: Date) => repeat === 'weekdays' && isWeekend(date);
  let next = addDays(latest, 1);
  while (isSkipped(next)) next = addDays(next, 1);
  return toDay(next);
};

export const isDay = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  isValid(parseDay(value));

export const isStatus = (value: unknown): value is TaskStatus =>
  STATUSES.some((status) => status.value === value);

/** Checks values from the browser. Throws if anything is not as expected. */
export const parseTaskFields = (input: TaskFields): TaskFields => {
  const text = (value: unknown, limit: number) => {
    if (typeof value !== 'string') throw new Error('Not a text');
    const trimmed = value.trim();
    if (trimmed.length > limit) throw new Error('Text is too long');
    return trimmed;
  };

  const isOneOf = (options: readonly { value: string }[], value: unknown) =>
    options.some((option) => option.value === value);

  const title = text(input?.title, LIMITS.title);
  if (!title) throw new Error('A task needs a title');
  if (input.dueDate !== '' && !isDay(input.dueDate))
    throw new Error('Not a day');
  if (!isStatus(input.status)) throw new Error('Not a status');
  if (!isOneOf(PRIORITIES, input.priority)) throw new Error('Not a priority');
  if (!isOneOf(REPEATS, input.repeat)) throw new Error('Not a repeat');
  if (input.repeat !== 'none' && !input.dueDate) {
    throw new Error('A repeating task needs a day');
  }
  const remindAt = text(input.remindAt, 40);
  if (remindAt && Number.isNaN(Date.parse(remindAt))) {
    throw new Error('Not a moment');
  }
  if (
    !Array.isArray(input.checklist) ||
    input.checklist.length > LIMITS.checklist
  ) {
    throw new Error('Not a checklist');
  }

  return {
    title,
    dueDate: input.dueDate,
    status: input.status,
    priority: input.priority,
    label: text(input.label, LIMITS.label),
    notes: text(input.notes, LIMITS.notes),
    checklist: input.checklist
      .map((item) => ({
        text: text(item?.text, LIMITS.checklistItem),
        isDone: item?.isDone === true,
      }))
      .filter((item) => item.text),
    repeat: input.repeat,
    remindAt: remindAt && new Date(remindAt).toISOString(),
    assigneeEmail: text(input.assigneeEmail, LIMITS.email).toLowerCase(),
  };
};

const priorityRank = ({ priority }: Task) =>
  PRIORITIES.findIndex(({ value }) => value === priority);

// The oldest day on top, tasks without a day last. On the same day, high priority first.
const byDay = (a: Task, b: Task) =>
  Number(!a.dueDate) - Number(!b.dueDate) ||
  a.dueDate.localeCompare(b.dueDate) ||
  priorityRank(a) - priorityRank(b);

const byDone = (a: Task, b: Task) =>
  (b.doneAt ?? '').localeCompare(a.doneAt ?? '');

export const getColumn = (tasks: Task[], status: TaskStatus) =>
  tasks
    .filter((task) => task.status === status)
    .sort(status === 'done' ? byDone : byDay);

/** What to do today: everything due by now, and what was finished today. */
export const getTodayTasks = (all: Task[], today: string) => {
  // Work that somebody else does is not on this list
  const tasks = all.filter(({ role }) => role !== 'given');

  return {
    open: tasks
      .filter(
        ({ status, dueDate }) =>
          status !== 'done' && dueDate && dueDate <= today,
      )
      .sort(byDay),
    done: getColumn(tasks, 'done').filter(
      ({ doneAt }) => doneAt && toDay(new Date(doneAt)) === today,
    ),
  };
};

export const groupByDay = (tasks: Task[], today: string) => {
  const open = tasks.filter(({ status }) => status !== 'done').sort(byDay);
  const weekEnd = nextDay(today, 7);

  return [
    { title: 'Late', items: open.filter((task) => isLate(task, today)) },
    { title: 'Today', items: open.filter(({ dueDate }) => dueDate === today) },
    {
      title: 'Next 7 days',
      items: open.filter(
        ({ dueDate }) => dueDate > today && dueDate <= weekEnd,
      ),
    },
    { title: 'Later', items: open.filter(({ dueDate }) => dueDate > weekEnd) },
    { title: 'No day', items: open.filter(({ dueDate }) => !dueDate) },
  ].filter(({ items }) => items.length > 0);
};
