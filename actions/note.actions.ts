'use server';

import { auth } from '@clerk/nextjs/server';
import { ObjectId } from 'mongodb';

import { getDb, toId } from '@/lib/mongodb';
import { Note, NOTE_LIMITS, NoteFields } from '@/lib/notes';

interface NoteDocument extends NoteFields {
  _id: ObjectId;
  userId: string;
  meetingId?: string;
  updatedAt: Date;
}

// Like the task functions: each one checks the user and the input
const getUserNotes = async () => {
  const { userId } = await auth();
  if (!userId) throw new Error('User is not authenticated');

  const db = await getDb();
  return { userId, notes: db.collection<NoteDocument>('notes') };
};

const toNote = ({ _id, title, body, meetingId, updatedAt }: NoteDocument): Note => ({
  id: _id.toString(),
  title,
  body,
  meetingId,
  updatedAt: updatedAt.toISOString(),
});

const checkText = (value: unknown, limit: number) => {
  if (typeof value !== 'string' || value.length > limit) {
    throw new Error('Not a text, or too long');
  }
  return value;
};

export const getNotes = async (): Promise<Note[]> => {
  const { userId, notes } = await getUserNotes();
  const own = await notes.find({ userId }).sort({ updatedAt: -1 }).toArray();
  return own.map(toNote);
};

export const addNote = async (): Promise<Note> => {
  const { userId, notes } = await getUserNotes();
  const note: NoteDocument = {
    _id: new ObjectId(),
    userId,
    title: '',
    body: '',
    updatedAt: new Date(),
  };
  await notes.insertOne(note);
  return toNote(note);
};

/** The user's own note of this meeting. It is created the first time. */
export const openMeetingNote = async (
  meetingId: string,
  title: string,
): Promise<Note> => {
  const { userId, notes } = await getUserNotes();
  if (typeof meetingId !== 'string' || !/^[\w-]{1,100}$/.test(meetingId)) {
    throw new Error('Not a meeting ID');
  }
  const note = await notes.findOneAndUpdate(
    { userId, meetingId },
    {
      $setOnInsert: {
        title: checkText(title, 10_000).slice(0, NOTE_LIMITS.title),
        body: '',
        updatedAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after' },
  );
  if (!note) throw new Error('Could not open the note');
  return toNote(note);
};

export const updateNote = async (id: string, fields: NoteFields): Promise<Note> => {
  const { userId, notes } = await getUserNotes();
  const note = await notes.findOneAndUpdate(
    { _id: toId(id), userId },
    {
      $set: {
        title: checkText(fields?.title, NOTE_LIMITS.title),
        body: checkText(fields?.body, NOTE_LIMITS.body),
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  );
  if (!note) throw new Error('Note not found');
  return toNote(note);
};

export const deleteNote = async (id: string) => {
  const { userId, notes } = await getUserNotes();
  await notes.deleteOne({ _id: toId(id), userId });
};
