export interface NoteFields {
  title: string;
  body: string;
}

export interface Note extends NoteFields {
  id: string;
  // Only for notes written during a meeting
  meetingId?: string;
  updatedAt: string;
}

export const NOTE_LIMITS = { title: 200, body: 50_000 };

export const DONE_MARK = '✓ ';

const BULLET = /^\s*(?:[-*•]|\d+[.)])?\s*/;

/** The lines that the cursor or the selection touches, without empty ones. */
export const getSelectedLines = (body: string, start: number, end: number) => {
  const from = body.slice(0, start).lastIndexOf('\n') + 1;
  const next = body.indexOf('\n', end);
  return body
    .slice(from, next === -1 ? undefined : next)
    .split('\n')
    .filter((line) => line.replace(BULLET, ''));
};

export const getTaskTitle = (line: string) => line.replace(BULLET, '').trim();

/** Shows in the note that this line is a task now. */
export const markLine = (body: string, line: string) => {
  const lines = body.split('\n');
  const index = lines.indexOf(line);
  if (index !== -1) lines[index] = DONE_MARK + getTaskTitle(line);
  return lines.join('\n');
};
