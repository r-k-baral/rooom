'use client';

import TaskPanel from './TaskPanel';
import { TaskStore } from '@/hooks/useTasks';
import { Task, TaskFields } from '@/lib/tasks';

interface OpenedTaskProps {
  store: TaskStore;
  // A task to change, or the start of a new one
  opened: Task | TaskFields;
  onCreated?: () => void;
  onClose: () => void;
}

/** Connects the panel to the saved tasks. */
const OpenedTask = ({ store, opened, onCreated, onClose }: OpenedTaskProps) => {
  const { tasks = [], add, update, remove, comment } = store;
  const id = 'id' in opened ? opened.id : undefined;
  const labels = [...new Set(tasks.map(({ label }) => label).filter(Boolean))].sort();

  const create = async (fields: TaskFields) => {
    const isSaved = await add(fields);
    if (isSaved) onCreated?.();
    return isSaved;
  };

  return (
    <TaskPanel
      initial={opened}
      saved={tasks.find((task) => task.id === id)}
      labels={labels}
      onSave={(fields, changes) => (id ? update(id, changes) : create(fields))}
      onDelete={id ? () => remove(id) : undefined}
      onComment={(text) => (id ? comment(id, text) : Promise.resolve(false))}
      onClose={onClose}
    />
  );
};

export default OpenedTask;
