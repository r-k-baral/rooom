'use server';

import { auth, clerkClient, currentUser } from '@clerk/nextjs/server';
import { differenceInCalendarDays } from 'date-fns';
import { Filter, ObjectId } from 'mongodb';

import { getDisplayName } from '@/lib/meetings';
import { getDb, toId } from '@/lib/mongodb';
import {
  getFields,
  getNextDay,
  isDay,
  LIMITS,
  parseDay,
  parseTaskFields,
  Task,
  TaskChange,
  TaskFields,
  TaskProblem,
} from '@/lib/tasks';

interface CommentDocument {
  _id: ObjectId;
  author: string;
  text: string;
  at: Date;
}

interface TaskDocument extends TaskFields {
  _id: ObjectId;
  // The owner
  userId: string;
  ownerName: string;
  assigneeId: string | null;
  assigneeName: string;
  createdAt: Date;
  doneAt: Date | null;
  dayOfMonth: number;
  // The next repeat, which was made when this one was done
  nextId: ObjectId | null;
  isReminded: boolean;
  comments: CommentDocument[];
}

type Person = Pick<TaskDocument, 'assigneeId' | 'assigneeName' | 'assigneeEmail'>;

const DONE_TASKS_SHOWN = 50;
const REMINDERS_AT_ONCE = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

// Anyone can call these functions with any values, not only the pages of this
// app. So each one checks the user and the input, and only touches tasks that
// the user owns or has received.
const getUserTasks = async () => {
  const { userId } = await auth();
  if (!userId) throw new Error('User is not authenticated');

  const db = await getDb();
  const isMine: Filter<TaskDocument> = {
    $or: [{ userId }, { assigneeId: userId }],
  };
  return { userId, isMine, tasks: db.collection<TaskDocument>('tasks') };
};

const getRole = (task: TaskDocument, userId: string) => {
  if (task.userId !== userId) return 'received';
  return task.assigneeId ? 'given' : 'own';
};

const toTask = (task: TaskDocument, userId: string): Task => ({
  ...getFields(task),
  id: task._id.toString(),
  doneAt: task.doneAt?.toISOString(),
  role: getRole(task, userId),
  ownerName: task.ownerName,
  assigneeName: task.assigneeName,
  comments: task.comments.map(({ _id, author, text, at }) => ({
    id: _id.toString(),
    author,
    text,
    at: at.toISOString(),
  })),
});

const getDayOfMonth = (day: string) => (day ? parseDay(day).getDate() : 1);

/** Finds the user with this email address, to give them a task. */
const findPerson = async (
  email: string,
  userId: string,
): Promise<Person | TaskProblem> => {
  const nobody = { assigneeId: null, assigneeName: '', assigneeEmail: '' };
  if (!email) return nobody;

  const problem = `Nobody uses Room with the address ${email}. Ask them to sign up first.`;
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) return { problem };

  const clerk = await clerkClient();
  const { data } = await clerk.users.getUserList({ emailAddress: [email], limit: 5 });
  // Anybody can type in an address. Only its real owner can confirm it.
  const person = data.find((user) =>
    user.emailAddresses.some(
      (address) =>
        address.emailAddress.toLowerCase() === email &&
        address.verification?.status === 'verified',
    ),
  );
  if (!person) return { problem };
  if (person.id === userId) return nobody;
  return {
    assigneeId: person.id,
    assigneeName: getDisplayName(person),
    assigneeEmail: email,
  };
};

export const getTasks = async (): Promise<Task[]> => {
  const { userId, isMine, tasks } = await getUserTasks();
  const [open, done] = await Promise.all([
    tasks
      .find({ ...isMine, status: { $ne: 'done' } })
      .sort({ _id: 1 })
      .toArray(),
    tasks
      .find({ ...isMine, status: 'done' })
      .sort({ doneAt: -1 })
      .limit(DONE_TASKS_SHOWN)
      .toArray(),
  ]);
  return [...open, ...done].map((task) => toTask(task, userId));
};

export const addTask = async (
  input: TaskFields,
): Promise<TaskChange | TaskProblem> => {
  const { userId, tasks } = await getUserTasks();
  const fields = parseTaskFields(input);
  const person = await findPerson(fields.assigneeEmail, userId);
  if ('problem' in person) return person;

  const task: TaskDocument = {
    ...fields,
    ...person,
    _id: new ObjectId(),
    userId,
    ownerName: getDisplayName(await currentUser()),
    createdAt: new Date(),
    doneAt: fields.status === 'done' ? new Date() : null,
    dayOfMonth: getDayOfMonth(fields.dueDate),
    nextId: null,
    isReminded: false,
    comments: [],
  };
  await tasks.insertOne(task);
  return { task: toTask(task, userId) };
};

const getNextRepeat = (task: TaskDocument, id: ObjectId, today: string) => {
  const dueDate = getNextDay(task.dueDate, task.repeat, today, task.dayOfMonth);
  const days = differenceInCalendarDays(parseDay(dueDate), parseDay(task.dueDate));

  return {
    ...task,
    _id: id,
    dueDate,
    status: 'todo' as const,
    checklist: task.checklist.map((item) => ({ ...item, isDone: false })),
    remindAt:
      task.remindAt &&
      new Date(Date.parse(task.remindAt) + days * DAY_MS).toISOString(),
    createdAt: new Date(),
    doneAt: null,
    nextId: null,
    isReminded: false,
    comments: [],
  };
};

/** Changes only the given fields, so two people can work on one task. */
export const updateTask = async (
  id: string,
  changes: Partial<TaskFields>,
  // The day where the user is. The server can be in another time zone.
  today: string,
): Promise<TaskChange | TaskProblem> => {
  const { userId, isMine, tasks } = await getUserTasks();
  if (!isDay(today)) throw new Error('Not a day');
  const own = { ...isMine, _id: toId(id) };
  const before = await tasks.findOne(own);
  if (!before) throw new Error('Task not found');

  const fields = parseTaskFields({ ...getFields(before), ...changes });
  // Only the owner can give a task to somebody
  if (before.userId !== userId) fields.assigneeEmail = before.assigneeEmail;
  const person: Partial<Person> | TaskProblem =
    fields.assigneeEmail === before.assigneeEmail
      ? {}
      : await findPerson(fields.assigneeEmail, userId);
  if ('problem' in person) return person;

  const isDone = fields.status === 'done';
  const wasDone = before.status === 'done';
  let nextId = before.nextId;
  let removedId: string | undefined;

  if (wasDone && !isDone && nextId) {
    // Ticked by mistake: takes back the next repeat, unless it was started
    const { deletedCount } = await tasks.deleteOne({
      _id: nextId,
      userId: before.userId,
      status: 'todo',
    });
    if (deletedCount) {
      removedId = nextId.toString();
      nextId = null;
    }
  }
  const isRepeated =
    isDone && !wasDone && fields.repeat !== 'none' && !before.nextId;
  if (isRepeated) nextId = new ObjectId();

  const task = await tasks.findOneAndUpdate(
    // Two clicks at the same time must not make two repeats
    { ...own, nextId: before.nextId, status: before.status },
    {
      $set: {
        ...fields,
        ...person,
        nextId,
        // A finished task keeps the time when it was finished
        doneAt: isDone ? before.doneAt ?? new Date() : null,
        dayOfMonth:
          fields.dueDate === before.dueDate
            ? before.dayOfMonth
            : getDayOfMonth(fields.dueDate),
        isReminded:
          fields.remindAt === before.remindAt ? before.isReminded : false,
      },
    },
    { returnDocument: 'after' },
  );
  if (!task) throw new Error('The task was changed at the same time');

  let added: Task | undefined;
  if (isRepeated && nextId) {
    const next = getNextRepeat(task, nextId, today);
    await tasks.insertOne(next);
    added = toTask(next, userId);
  }
  return { task: toTask(task, userId), added, removedId };
};

/** The owner deletes the task. The person who received it gives it back. */
export const deleteTask = async (id: string) => {
  const { userId, tasks } = await getUserTasks();
  const _id = toId(id);
  const { deletedCount } = await tasks.deleteOne({ _id, userId });
  if (deletedCount) return;
  await tasks.updateOne(
    { _id, assigneeId: userId },
    { $set: { assigneeId: null, assigneeName: '', assigneeEmail: '' } },
  );
};

export const addComment = async (id: string, text: string): Promise<Task> => {
  const { userId, isMine, tasks } = await getUserTasks();
  const own = { ...isMine, _id: toId(id) };
  const comment = typeof text === 'string' ? text.trim() : '';
  if (!comment || comment.length > LIMITS.comment) throw new Error('Not a comment');

  const task = await tasks.findOneAndUpdate(
    own,
    {
      $push: {
        comments: {
          $each: [
            {
              _id: new ObjectId(),
              author: getDisplayName(await currentUser()),
              text: comment,
              at: new Date(),
            },
          ],
          // Keeps the newest ones
          $slice: -LIMITS.comments,
        },
      },
    },
    { returnDocument: 'after' },
  );
  if (!task) throw new Error('Task not found');
  return toTask(task, userId);
};

/** Reminders that are due now. Each one is given out only once. */
export const takeReminders = async (): Promise<string[]> => {
  const { userId, tasks } = await getUserTasks();
  const titles: string[] = [];

  while (titles.length < REMINDERS_AT_ONCE) {
    const task = await tasks.findOneAndUpdate(
      {
        // Reminds the person who has to do the work
        $or: [{ assigneeId: userId }, { userId, assigneeId: null }],
        status: { $ne: 'done' },
        remindAt: { $gt: '', $lte: new Date().toISOString() },
        isReminded: false,
      },
      { $set: { isReminded: true } },
    );
    if (!task) break;
    titles.push(task.title);
  }
  return titles;
};
