'use client';

import {
  Bell,
  CalendarDays,
  Flag,
  ListChecks,
  MessageSquare,
  NotebookPen,
  Repeat,
  UserRound,
} from 'lucide-react';

import { formatDay, isLate, REPEATS, Task, TaskStatus } from '@/lib/tasks';
import { cn } from '@/lib/utils';

export interface TaskItemProps {
  task: Task;
  today: string;
  onOpen: (task: Task) => void;
  onStatus: (task: Task, status: TaskStatus) => void;
  // On the board the column already shows the status
  isCard?: boolean;
}

const TaskItem = ({ task, today, onOpen, onStatus, isCard }: TaskItemProps) => {
  const { title, dueDate, status, priority, label, notes, checklist } = task;
  const isDone = status === 'done';
  const late = isLate(task, today);
  const icon = 'size-4 shrink-0';

  return (
    <div
      className={cn(
        'flex min-w-0 items-start transition-colors hover:bg-soft/60',
        isCard ? 'border border-line bg-surface' : 'border-b border-line',
      )}
    >
      <label className="flex-center size-12 shrink-0 cursor-pointer">
        <input
          type="checkbox"
          aria-label={`${title}: done`}
          checked={isDone}
          onChange={() => onStatus(task, isDone ? 'todo' : 'done')}
          className="size-6 cursor-pointer accent-primary"
        />
      </label>
      <button
        type="button"
        onClick={() => onOpen(task)}
        className="min-h-12 min-w-0 flex-1 py-2.5 pr-3 text-left"
      >
        <span
          className={cn(
            'line-clamp-3 text-[17px] font-medium leading-snug [overflow-wrap:anywhere]',
            isDone && 'text-muted line-through',
          )}
        >
          {title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted empty:hidden">
          {!isCard && status === 'doing' && (
            <span className="bg-primary px-2 text-on-primary">In progress</span>
          )}
          {dueDate && (
            <span className={cn('flex items-center gap-1.5', late && 'font-medium text-danger')}>
              <CalendarDays className={icon} aria-hidden />
              {late && 'Late: '}
              {formatDay(dueDate, today)}
            </span>
          )}
          {task.role !== 'own' && (
            <span className="flex items-center gap-1.5 font-medium text-primary">
              <UserRound className={icon} aria-hidden />
              {task.role === 'given'
                ? `For ${task.assigneeName}`
                : `From ${task.ownerName}`}
            </span>
          )}
          {task.repeat !== 'none' && (
            <span className="flex items-center gap-1.5">
              <Repeat className={icon} aria-hidden />
              {REPEATS.find(({ value }) => value === task.repeat)?.label}
            </span>
          )}
          {task.remindAt && !isDone && (
            <span className="flex items-center gap-1.5">
              <Bell className={icon} aria-hidden />
              {new Date(task.remindAt).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </span>
          )}
          {priority !== 'normal' && (
            <span
              className={cn(
                'flex items-center gap-1.5',
                priority === 'high' && !isDone && 'font-medium text-danger',
              )}
            >
              <Flag
                className={cn(icon, priority === 'high' && 'fill-current')}
                aria-hidden
              />
              {priority === 'high' ? 'High' : 'Low'}
            </span>
          )}
          {checklist.length > 0 && (
            <span className="flex items-center gap-1.5">
              <ListChecks className={icon} aria-hidden />
              <span className="sr-only">Checklist </span>
              {checklist.filter((item) => item.isDone).length}/{checklist.length}
            </span>
          )}
          {task.comments.length > 0 && (
            <span className="flex items-center gap-1.5">
              <MessageSquare className={icon} aria-hidden />
              <span className="sr-only">Comments </span>
              {task.comments.length}
            </span>
          )}
          {notes && (
            <span className="flex items-center gap-1.5">
              <NotebookPen className={icon} aria-hidden />
              Notes
            </span>
          )}
          {label && (
            <span className="bg-soft px-2 text-primary [overflow-wrap:anywhere]">{label}</span>
          )}
        </span>
      </button>
    </div>
  );
};

export default TaskItem;
