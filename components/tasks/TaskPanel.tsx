'use client';

import { FormEvent, KeyboardEvent, useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, X } from 'lucide-react';

import TaskComments from './TaskComments';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { Sheet, SheetContent, SheetTitle } from '../ui/sheet';
import { Textarea } from '../ui/textarea';
import { askForNotifications } from '../ReminderWatcher';
import {
  ChecklistItem,
  getFields,
  LIMITS,
  PRIORITIES,
  REPEATS,
  STATUSES,
  Task,
  TaskFields,
  TaskPriority,
  TaskRepeat,
  TaskStatus,
} from '@/lib/tasks';
import { cn } from '@/lib/utils';

interface TaskPanelProps {
  initial: TaskFields;
  // The task as it is now, for its people and comments. New tasks have none.
  saved?: Task;
  // Labels that were used before
  labels: string[];
  onSave: (fields: TaskFields, changes: Partial<TaskFields>) => Promise<boolean>;
  // Only a saved task can be deleted
  onDelete?: () => Promise<boolean>;
  onComment: (text: string) => Promise<boolean>;
  onClose: () => void;
}

// The date field of the browser works with the time of the user
const toLocalTime = (moment: string) =>
  moment && format(new Date(moment), "yyyy-MM-dd'T'HH:mm");

const getChanges = (before: TaskFields, after: TaskFields): Partial<TaskFields> =>
  Object.fromEntries(
    Object.entries(after).filter(
      ([name, value]) =>
        JSON.stringify(value) !== JSON.stringify(before[name as keyof TaskFields]),
    ),
  );

const fieldName = 'mb-2 block font-semibold';

const TaskPanel = ({
  initial,
  saved,
  labels,
  onSave,
  onDelete,
  onComment,
  onClose,
}: TaskPanelProps) => {
  const [before] = useState(() => getFields(initial));
  const [fields, setFields] = useState(before);
  const [newItem, setNewItem] = useState('');
  const [question, setQuestion] = useState<'save' | 'delete'>();
  const [isBusy, setIsBusy] = useState(false);

  const change = (values: Partial<TaskFields>) =>
    setFields((current) => ({ ...current, ...values }));

  const { checklist } = fields;
  const isFull = checklist.length >= LIMITS.checklist;
  // Text that is typed but not added yet counts too
  const complete: TaskFields =
    newItem.trim() && !isFull
      ? { ...fields, checklist: [...checklist, { text: newItem.trim(), isDone: false }] }
      : fields;
  const changes = getChanges(before, complete);
  const isChanged = Object.keys(changes).length > 0;
  const isReceived = saved?.role === 'received';

  const changeItem = (index: number, values: Partial<ChecklistItem>) =>
    change({
      checklist: checklist.map((item, i) =>
        i === index ? { ...item, ...values } : item,
      ),
    });

  const addItem = () => {
    change({ checklist: complete.checklist });
    setNewItem('');
  };

  const onItemKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    // Enter would save the whole task
    event.preventDefault();
    addItem();
  };

  const run = async (action: () => Promise<boolean>) => {
    if (isBusy) return;
    setIsBusy(true);
    if (await action()) onClose();
    else {
      setIsBusy(false);
      setQuestion(undefined);
    }
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    // The browser only allows this question after a click
    if (changes.remindAt) askForNotifications();
    run(() => onSave(complete, changes));
  };

  const close = () => (isChanged ? setQuestion('save') : onClose());

  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          if (!onDelete) return;
          // To read a task, nobody needs its title selected or a phone keyboard
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
        className="w-full border-l-0 p-0 text-deep outline-none sm:max-w-[560px]"
      >
        <form onSubmit={save} className="flex h-full flex-col">
          <SheetTitle className="display flex h-[68px] shrink-0 items-center border-b border-line px-5 text-[26px] font-medium text-deep sm:px-8">
            {onDelete ? 'Task' : 'New task'}
          </SheetTitle>
          <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto p-5 sm:px-8 sm:py-7">
            <div>
              <label htmlFor="task-title" className={fieldName}>
                What needs to be done?
              </label>
              <Input
                id="task-title"
                required
                pattern=".*\S.*"
                title="Write a few words"
                autoComplete="off"
                maxLength={LIMITS.title}
                value={fields.title}
                onChange={(e) => change({ title: e.target.value })}
              />
            </div>

            <div className="grid gap-x-4 gap-y-5 min-[420px]:grid-cols-2">
              <div>
                <label htmlFor="task-status" className={fieldName}>
                  Status
                </label>
                <Select
                  id="task-status"
                  className="w-full"
                  options={STATUSES}
                  value={fields.status}
                  onChange={(e) => change({ status: e.target.value as TaskStatus })}
                />
              </div>
              <div>
                <label htmlFor="task-day" className={fieldName}>
                  Day
                </label>
                <Input
                  id="task-day"
                  type="date"
                  value={fields.dueDate}
                  onChange={(e) =>
                    change({
                      dueDate: e.target.value,
                      // Without a day there is nothing to repeat
                      ...(!e.target.value && { repeat: 'none' }),
                    })
                  }
                />
              </div>
              <div>
                <label htmlFor="task-priority" className={fieldName}>
                  Priority
                </label>
                <Select
                  id="task-priority"
                  className="w-full"
                  options={PRIORITIES}
                  value={fields.priority}
                  onChange={(e) => change({ priority: e.target.value as TaskPriority })}
                />
              </div>
              <div>
                <label htmlFor="task-label" className={fieldName}>
                  Label
                </label>
                <Input
                  id="task-label"
                  list="task-labels"
                  autoComplete="off"
                  placeholder="Sales, Office..."
                  maxLength={LIMITS.label}
                  value={fields.label}
                  onChange={(e) => change({ label: e.target.value })}
                />
                <datalist id="task-labels">
                  {labels.map((label) => (
                    <option key={label} value={label} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="grid gap-x-4 gap-y-5 min-[420px]:grid-cols-2">
              <div>
                <label htmlFor="task-repeat" className={fieldName}>
                  Repeat
                </label>
                <Select
                  id="task-repeat"
                  className="w-full disabled:opacity-50"
                  disabled={!fields.dueDate}
                  title={fields.dueDate ? undefined : 'Choose a day first'}
                  options={REPEATS}
                  value={fields.repeat}
                  onChange={(e) => change({ repeat: e.target.value as TaskRepeat })}
                />
              </div>
              <div>
                <label htmlFor="task-reminder" className={fieldName}>
                  Reminder
                </label>
                <Input
                  id="task-reminder"
                  type="datetime-local"
                  max="9999-12-31T23:59"
                  value={toLocalTime(fields.remindAt)}
                  onChange={(e) =>
                    change({
                      remindAt:
                        e.target.value && new Date(e.target.value).toISOString(),
                    })
                  }
                />
              </div>
              {fields.remindAt && (
                <p className="text-muted min-[420px]:col-span-2">
                  You see the reminder while Room is open in your browser.
                </p>
              )}
            </div>

            {isReceived ? (
              <p>
                <span className={fieldName}>From</span>
                {saved.ownerName} gave you this task.
              </p>
            ) : (
              <div>
                <label htmlFor="task-person" className={fieldName}>
                  Give to another person
                </label>
                <Input
                  id="task-person"
                  type="email"
                  autoComplete="off"
                  placeholder="Email address they use for Room"
                  maxLength={LIMITS.email}
                  value={fields.assigneeEmail}
                  onChange={(e) =>
                    change({ assigneeEmail: e.target.value.trim().toLowerCase() })
                  }
                />
                {saved?.role === 'given' && (
                  <p className="mt-2 text-muted">
                    {saved.assigneeName} has this task.
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="task-notes" className={fieldName}>
                Notes
              </label>
              <Textarea
                id="task-notes"
                className="min-h-[200px] resize-y bg-[repeating-linear-gradient(#fff_0_31px,#f0dcd9_31px_32px)] py-0 leading-8 [background-attachment:local]"
                placeholder="Write anything you need to remember"
                maxLength={LIMITS.notes}
                value={fields.notes}
                onChange={(e) => change({ notes: e.target.value })}
              />
            </div>

            <fieldset>
              <legend className={fieldName}>Checklist</legend>
              {checklist.map((item, i) => (
                <div key={i} className="flex items-center border-b border-line">
                  <label className="flex-center size-11 shrink-0 cursor-pointer">
                    <input
                      type="checkbox"
                      aria-label={`${item.text || 'Empty step'}: done`}
                      checked={item.isDone}
                      onChange={(e) => changeItem(i, { isDone: e.target.checked })}
                      className="size-5 cursor-pointer accent-wine"
                    />
                  </label>
                  <input
                    aria-label={`Step ${i + 1}`}
                    maxLength={LIMITS.checklistItem}
                    value={item.text}
                    onChange={(e) => changeItem(i, { text: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                    className={cn(
                      'h-11 min-w-0 flex-1 bg-transparent px-1',
                      item.isDone && 'text-muted line-through',
                    )}
                  />
                  <button
                    type="button"
                    aria-label={`Remove step ${i + 1}`}
                    onClick={() =>
                      change({ checklist: checklist.filter((_, other) => other !== i) })
                    }
                    className="flex-center size-11 shrink-0 text-muted hover:bg-blush hover:text-wine"
                  >
                    <X className="size-5" aria-hidden />
                  </button>
                </div>
              ))}
              {!isFull && (
                <div className="mt-3 flex gap-2">
                  <Input
                    aria-label="New step"
                    placeholder="Add a step"
                    autoComplete="off"
                    maxLength={LIMITS.checklistItem}
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={onItemKey}
                    className="min-w-0"
                  />
                  <Button
                    variant="outline"
                    type="button"
                    aria-label="Add step"
                    onClick={addItem}
                    className="px-3.5"
                  >
                    <Plus className="size-5" aria-hidden />
                  </Button>
                </div>
              )}
            </fieldset>

            {saved && <TaskComments comments={saved.comments} onAdd={onComment} />}
          </div>

          <div
            className="flex min-h-[80px] flex-wrap items-center gap-3 border-t border-line px-5 py-4 sm:px-8"
            aria-live="polite"
          >
            {question === 'delete' && onDelete && (
              <>
                <p className="mr-auto font-semibold">{isReceived ? 'Give this task back?' : 'Delete this task?'}</p>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isBusy}
                  onClick={() => run(onDelete)}
                >
                  {isReceived ? 'Give back' : 'Delete'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setQuestion(undefined)}>
                  Keep
                </Button>
              </>
            )}
            {question === 'save' && (
              <>
                <p className="mr-auto font-semibold">Save your changes?</p>
                <Button type="submit" disabled={isBusy}>
                  Save
                </Button>
                <Button type="button" variant="outline" onClick={onClose}>
                  Don&apos;t save
                </Button>
              </>
            )}
            {!question && (
              <>
                <Button type="submit" disabled={isBusy}>
                  {isBusy ? 'Saving...' : onDelete ? 'Save' : 'Add task'}
                </Button>
                {onDelete && (
                  <Button
                    type="button"
                    variant="outline"
                    className="ml-auto border-transparent"
                    onClick={() => setQuestion('delete')}
                  >
                    {!isReceived && <Trash2 className="size-5" aria-hidden />}
                    {isReceived ? 'Give back' : 'Delete'}
                  </Button>
                )}
              </>
            )}
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
};

export default TaskPanel;
