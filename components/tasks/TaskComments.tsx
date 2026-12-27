'use client';

import { KeyboardEvent, useState } from 'react';

import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { formatDateTime } from '@/lib/meetings';
import { LIMITS, TaskComment } from '@/lib/tasks';

interface TaskCommentsProps {
  comments: TaskComment[];
  onAdd: (text: string) => Promise<boolean>;
}

const TaskComments = ({ comments, onAdd }: TaskCommentsProps) => {
  const [text, setText] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const send = async () => {
    if (isBusy || !text.trim()) return;
    setIsBusy(true);
    if (await onAdd(text)) setText('');
    setIsBusy(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    // Enter would save the whole task
    event.preventDefault();
    send();
  };

  return (
    <section aria-label="Comments">
      <h3 className="mb-2 font-semibold">Comments</h3>
      {comments.map((comment) => (
        <div key={comment.id} className="border-b border-line py-3">
          <p className="flex flex-wrap gap-x-3">
            <span className="font-semibold [overflow-wrap:anywhere]">
              {comment.author}
            </span>
            <span className="text-muted">{formatDateTime(comment.at)}</span>
          </p>
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{comment.text}</p>
        </div>
      ))}
      <div className="mt-3 flex gap-2">
        <Input
          aria-label="New comment"
          placeholder="Write a comment"
          autoComplete="off"
          maxLength={LIMITS.comment}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          className="min-w-0"
        />
        <Button type="button" variant="outline" disabled={isBusy} onClick={send}>
          Send
        </Button>
      </div>
    </section>
  );
};

export default TaskComments;
