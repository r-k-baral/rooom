'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ListPlus } from 'lucide-react';

import { addTask } from '@/actions/task.actions';
import { updateNote } from '@/actions/note.actions';
import { Button } from '../ui/button';
import { useToast } from '../ui/use-toast';
import {
  DONE_MARK,
  getSelectedLines,
  getTaskTitle,
  markLine,
  Note,
  NOTE_LIMITS,
} from '@/lib/notes';
import { LIMITS, newTask, toDay } from '@/lib/tasks';

const SAVE_AFTER_MS = 800;

const STATES = {
  saved: 'Saved',
  waiting: 'Saving...',
  failed: 'Not saved',
};

interface NoteEditorProps {
  note: Note;
  onSaved?: (note: Note) => void;
}

/** A notepad that saves by itself. Use the note's ID as key. */
const NoteEditor = ({ note, onSaved }: NoteEditorProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [state, setState] = useState<keyof typeof STATES>('saved');
  const [isAdding, setIsAdding] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const latest = useRef({ title, body });
  const saved = useRef(latest.current);
  const isSaving = useRef(false);
  const onSavedRef = useRef(onSaved);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  const save = useCallback(async () => {
    if (isSaving.current) return;
    isSaving.current = true;
    try {
      // More text can come in while the last text is being saved
      while (saved.current !== latest.current) {
        const values = latest.current;
        const result = await updateNote(note.id, values);
        saved.current = values;
        onSavedRef.current?.(result);
      }
      setState('saved');
    } catch (error) {
      console.error('Could not save the note', error);
      setState('failed');
    } finally {
      isSaving.current = false;
    }
  }, [note.id]);

  useEffect(() => {
    if (latest.current.title === title && latest.current.body === body) return;
    latest.current = { title, body };
    setState('waiting');
    const timer = setTimeout(save, SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [title, body, save]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (saved.current !== latest.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      // Closing the note or leaving the meeting saves the last words
      save();
    };
  }, [save]);

  const makeTasks = async () => {
    const field = textRef.current;
    if (!field || isAdding) return;
    const lines = getSelectedLines(
      body,
      field.selectionStart,
      field.selectionEnd,
    ).filter((line) => !line.startsWith(DONE_MARK));
    if (lines.length === 0) {
      toast({
        title: 'No line chosen',
        description: 'Put the cursor on a line that is not a task yet.',
      });
      return;
    }

    setIsAdding(true);
    let count = 0;
    try {
      for (const line of lines) {
        const text = getTaskTitle(line);
        const result = await addTask({
          ...newTask(toDay(new Date()), text.slice(0, LIMITS.title)),
          notes: [
            text.length > LIMITS.title && text.slice(0, LIMITS.notes - 300),
            title && `From the note "${title}"`,
          ]
            .filter(Boolean)
            .join('\n\n'),
        });
        if ('problem' in result) throw new Error(result.problem);
        count++;
        setBody((current) => markLine(current, line).slice(0, NOTE_LIMITS.body));
      }
    } catch (error) {
      console.error(error);
      toast({ title: 'Could not make the task', description: 'Please try again.' });
    }
    if (count > 0) {
      toast({
        title: count === 1 ? 'Task added for today' : `${count} tasks added for today`,
      });
    }
    setIsAdding(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-white text-deep">
      <input
        aria-label="Title"
        placeholder="Title"
        autoComplete="off"
        maxLength={NOTE_LIMITS.title}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="display h-14 w-full shrink-0 bg-transparent px-4 text-2xl placeholder:text-muted"
      />
      <textarea
        ref={textRef}
        aria-label="Note"
        placeholder="Write here. Every line can become a task."
        maxLength={NOTE_LIMITS.body}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className="min-h-[160px] w-full flex-1 resize-none border-y border-line bg-[repeating-linear-gradient(#fff_0_31px,#f0dcd9_31px_32px)] px-4 text-base leading-8 [background-attachment:local] placeholder:text-muted"
      />
      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 p-3">
        <Button size="sm" onClick={makeTasks} disabled={isAdding}>
          <ListPlus className="size-5" aria-hidden />
          {isAdding ? 'Adding...' : 'Make line a task'}
        </Button>
        <p role="status" className="text-muted">
          {STATES[state]}
        </p>
        {state === 'failed' && (
          <button
            type="button"
            onClick={save}
            className="min-h-6 font-semibold underline underline-offset-4"
          >
            Save again
          </button>
        )}
      </div>
    </div>
  );
};

export default NoteEditor;
