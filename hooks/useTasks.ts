import { useCallback, useEffect, useState } from 'react';

import {
  addComment,
  addTask,
  deleteTask,
  getTasks,
  updateTask,
} from '@/actions/task.actions';
import { useToast } from '@/components/ui/use-toast';
import {
  Task,
  TaskChange,
  TaskFields,
  TaskProblem,
  TaskStatus,
  toDay,
} from '@/lib/tasks';

// Changes by itself at midnight, for people who leave the page open
const useToday = () => {
  const [today, setToday] = useState(() => toDay(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setToday(toDay(new Date())), 30_000);
    return () => clearInterval(timer);
  }, []);

  return today;
};

export const useTasks = () => {
  const { toast } = useToast();
  const today = useToday();
  const [tasks, setTasks] = useState<Task[]>();
  const [hasError, setHasError] = useState(false);

  const load = useCallback(async () => {
    setHasError(false);
    try {
      setTasks(await getTasks());
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    load();
    // Shows what others changed while this page was in the background
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      getTasks()
        .then(setTasks)
        .catch((error) => console.error(error));
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [load]);

  const replace = (task: Task) =>
    setTasks((all) => all?.map((other) => (other.id === task.id ? task : other)));

  // Returns false if it failed, so that forms can stay open with their text
  const attempt = async (
    action: () => Promise<TaskProblem | void>,
    errorTitle: string,
  ) => {
    try {
      const result = await action();
      if (!result) return true;
      toast({ title: errorTitle, description: result.problem });
    } catch (error) {
      console.error(error);
      toast({ title: errorTitle, description: 'Please try again.' });
    }
    return false;
  };

  const show = (result: TaskChange | TaskProblem) => {
    if ('problem' in result) return result;
    const { task, added, removedId } = result;
    setTasks((all = []) => {
      const others = all.filter(({ id }) => id !== task.id && id !== removedId);
      return added ? [...others, task, added] : [...others, task];
    });
  };

  const add = (fields: TaskFields) =>
    attempt(async () => show(await addTask(fields)), 'Could not save the task');

  const update = (id: string, changes: Partial<TaskFields>) =>
    attempt(
      async () => show(await updateTask(id, changes, today)),
      'Could not save the task',
    );

  // Shows the change at once, and takes it back if saving fails
  const setStatus = async (task: Task, status: TaskStatus) => {
    if (task.status === status) return;
    const doneAt = status === 'done' ? new Date().toISOString() : undefined;
    replace({ ...task, status, doneAt });
    const isSaved = await attempt(
      async () => show(await updateTask(task.id, { status }, today)),
      'Could not change the task',
    );
    if (!isSaved) replace(task);
  };

  const remove = (id: string) =>
    attempt(async () => {
      await deleteTask(id);
      setTasks((all) => all?.filter((task) => task.id !== id));
    }, 'Could not delete the task');

  const comment = (id: string, text: string) =>
    attempt(
      async () => replace(await addComment(id, text)),
      'Could not save the comment',
    );

  return {
    tasks,
    today,
    hasError,
    retry: load,
    add,
    update,
    setStatus,
    remove,
    comment,
  };
};

export type TaskStore = ReturnType<typeof useTasks>;
