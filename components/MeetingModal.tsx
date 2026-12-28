'use client';
import { FormEvent, ReactNode } from 'react';

import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  handleClick: () => void;
  buttonText: string;
  isBusy?: boolean;
}

const MeetingModal = ({
  isOpen,
  onClose,
  title,
  children,
  handleClick,
  buttonText,
  isBusy = false,
}: MeetingModalProps) => {
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isBusy) handleClick();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-[540px] p-6 sm:p-9"
      >
        <form className="flex min-w-0 flex-col gap-6" onSubmit={onSubmit}>
          <DialogTitle className="display pr-12 text-[30px] font-medium sm:text-4xl">
            {title}
          </DialogTitle>
          {children}
          <Button type="submit" disabled={isBusy}>
            {isBusy ? 'Please wait...' : buttonText}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MeetingModal;
