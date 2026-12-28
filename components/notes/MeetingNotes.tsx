'use client';

import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';

import { openMeetingNote } from '@/actions/note.actions';
import ErrorMessage from '../ErrorMessage';
import NoteEditor from './NoteEditor';
import { Note } from '@/lib/notes';

interface MeetingNotesProps {
  meetingId: string;
  title: string;
  onClose: () => void;
}

/** The user's own notes, next to the call. They are also on the Notes page. */
const MeetingNotes = ({ meetingId, title, onClose }: MeetingNotesProps) => {
  const [note, setNote] = useState<Note>();
  const [hasError, setHasError] = useState(false);

  const load = useCallback(async () => {
    setHasError(false);
    try {
      setNote(await openMeetingNote(meetingId, title));
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  }, [meetingId, title]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section
      aria-label="Meeting notes"
      className="flex h-full flex-col bg-surface text-ink"
    >
      <div className="flex-between shrink-0 border-b border-line bg-soft pl-4">
        <h2 className="font-semibold">My notes, only for me</h2>
        <button
          type="button"
          aria-label="Close notes"
          onClick={onClose}
          className="flex-center size-11 text-primary hover:bg-surface"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {hasError && <ErrorMessage title="Could not open your notes" onRetry={load} />}
        {!hasError && !note && (
          <p role="status" className="p-4">
            Opening your notes...
          </p>
        )}
        {note && <NoteEditor key={note.id} note={note} />}
      </div>
    </section>
  );
};

export default MeetingNotes;
