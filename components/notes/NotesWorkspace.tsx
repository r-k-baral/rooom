'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Plus, Search, Trash2, Video } from 'lucide-react';

import { addNote, deleteNote, getNotes } from '@/actions/note.actions';
import ErrorMessage from '../ErrorMessage';
import Loader from '../Loader';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useToast } from '../ui/use-toast';
import NoteEditor from './NoteEditor';
import { formatDateTime } from '@/lib/meetings';
import { Note } from '@/lib/notes';
import { cn } from '@/lib/utils';

const NotesWorkspace = () => {
  const { toast } = useToast();
  const [notes, setNotes] = useState<Note[]>();
  const [hasError, setHasError] = useState(false);
  const [openId, setOpenId] = useState<string>();
  const [search, setSearch] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const load = useCallback(async () => {
    setHasError(false);
    try {
      setNotes(await getNotes());
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSaved = useCallback(
    (note: Note) =>
      setNotes((all) => all?.map((other) => (other.id === note.id ? note : other))),
    [],
  );

  if (hasError)
    return <ErrorMessage title="Could not load your notes" onRetry={load} />;
  if (!notes) return <Loader />;

  const open = (id?: string) => {
    setOpenId(id);
    setIsAsking(false);
  };

  const run = async (action: () => Promise<void>, errorTitle: string) => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await action();
    } catch (error) {
      console.error(error);
      toast({ title: errorTitle, description: 'Please try again.' });
    }
    setIsBusy(false);
  };

  const create = () =>
    run(async () => {
      const note = await addNote();
      setNotes((all) => [note, ...(all ?? [])]);
      setSearch('');
      open(note.id);
    }, 'Could not make a note');

  const remove = (id: string) =>
    run(async () => {
      await deleteNote(id);
      open();
      setNotes((all) => all?.filter((note) => note.id !== id));
    }, 'Could not delete the note');

  const words = search.trim().toLowerCase();
  const shown = notes.filter(({ title, body }) =>
    `${title}\n${body}`.toLowerCase().includes(words),
  );
  const opened = notes.find(({ id }) => id === openId);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      {/* On phones either the list or one note is on the screen */}
      <div className={cn('min-w-0', opened && 'max-lg:hidden')}>
        <div className="flex gap-3">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-3.5 size-5 text-muted"
              aria-hidden
            />
            <Input
              type="search"
              aria-label="Search notes"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button onClick={create} disabled={isBusy} className="px-4">
            <Plus className="size-5" aria-hidden />
            New note
          </Button>
        </div>
        <ul className="mt-5 border-t border-line">
          {shown.map((note) => (
            <li key={note.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => open(note.id)}
                aria-current={note.id === openId || undefined}
                className={cn(
                  'w-full px-3 py-3.5 text-left transition-colors',
                  note.id === openId ? 'bg-blush' : 'hover:bg-blush/60',
                )}
              >
                <span className="line-clamp-1 text-[17px] font-semibold [overflow-wrap:anywhere]">
                  {note.title || 'No title'}
                </span>
                <span className="line-clamp-1 text-muted [overflow-wrap:anywhere]">
                  {note.body || 'Empty'}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-[15px] text-muted">
                  {note.meetingId && (
                    <>
                      <Video className="size-4" aria-hidden />
                      <span className="mr-2">Meeting</span>
                    </>
                  )}
                  {formatDateTime(note.updatedAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {shown.length === 0 && (
          <p className="py-6 text-muted">
            {words
              ? 'No note matches your search.'
              : 'You have no notes yet. Notes you write in a meeting are listed here too.'}
          </p>
        )}
      </div>

      {opened ? (
        <div className="flex min-w-0 flex-col">
          <div className="mb-3 flex min-h-12 flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => open()} className="lg:hidden">
              <ArrowLeft className="size-5" aria-hidden />
              All notes
            </Button>
            {isAsking ? (
              <>
                <p className="ml-auto font-semibold">Delete this note?</p>
                <Button
                  variant="destructive"
                  disabled={isBusy}
                  onClick={() => remove(opened.id)}
                >
                  Delete
                </Button>
                <Button variant="outline" onClick={() => setIsAsking(false)}>
                  Keep
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                className="ml-auto border-transparent"
                onClick={() => setIsAsking(true)}
              >
                <Trash2 className="size-5" aria-hidden />
                Delete
              </Button>
            )}
          </div>
          <div className="h-[calc(100dvh-280px)] min-h-[360px] border border-muted">
            <NoteEditor key={opened.id} note={opened} onSaved={onSaved} />
          </div>
        </div>
      ) : (
        <p className="flex-center min-h-[360px] border border-line p-6 text-center text-lg text-muted max-lg:hidden">
          Choose a note, or make a new one.
        </p>
      )}
    </div>
  );
};

export default NotesWorkspace;
