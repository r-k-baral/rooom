'use client';

import { DragEvent, useState } from 'react';

import TaskItem, { TaskItemProps } from './TaskItem';
import { getColumn, STATUSES, Task, TaskStatus } from '@/lib/tasks';
import { cn } from '@/lib/utils';

interface TaskBoardProps extends Pick<TaskItemProps, 'today' | 'onOpen' | 'onStatus'> {
  tasks: Task[];
}

/** Cards can be dragged with a mouse. On phones the status is changed in the task. */
const TaskBoard = ({ tasks, onStatus, ...itemProps }: TaskBoardProps) => {
  const [target, setTarget] = useState<TaskStatus>();

  const onDrop = (event: DragEvent, status: TaskStatus) => {
    event.preventDefault();
    setTarget(undefined);
    const id = event.dataTransfer.getData('text/plain');
    const task = tasks.find((other) => other.id === id);
    if (task) onStatus(task, status);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {STATUSES.map(({ value, label }) => {
        const items = getColumn(tasks, value);

        return (
          <section
            key={value}
            aria-label={label}
            onDragOver={(event) => {
              event.preventDefault();
              setTarget(value);
            }}
            onDragLeave={() => setTarget(undefined)}
            onDrop={(event) => onDrop(event, value)}
            className={cn(
              'min-w-0 border-t-4 border-primary bg-soft/40 p-3 lg:min-h-[420px]',
              target === value && 'bg-soft',
            )}
          >
            <h2 className="flex-between mb-3 px-1 text-lg font-semibold">
              {label}
              <span className="text-muted">{items.length}</span>
            </h2>
            <ul className="flex flex-col gap-2.5">
              {items.map((task) => (
                <li
                  key={task.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', task.id);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                  onDragEnd={() => setTarget(undefined)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <TaskItem isCard task={task} onStatus={onStatus} {...itemProps} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default TaskBoard;
