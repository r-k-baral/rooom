'use client';

import { useEffect } from 'react';

import { takeReminders } from '@/actions/task.actions';
import { useToast } from './ui/use-toast';

const CHECK_EVERY_MS = 60_000;

/** Call this after a click. Some browsers do not have notifications. */
export const askForNotifications = () => {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
};

const notify = async (text: string) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const options = { body: text, icon: '/icons/icon-192.png' };
  try {
    // Phones only allow notifications that come from the service worker
    const worker = await navigator.serviceWorker?.getRegistration();
    if (worker?.active) {
      await worker.showNotification('Reminder', options);
      return;
    }
    const notification = new Notification('Reminder', options);
    notification.onclick = () => window.focus();
  } catch (error) {
    // The message on the page is enough
    console.error('Could not show the notification', error);
  }
};

/** Looks once a minute if a reminder is due, on every page after login. */
const ReminderWatcher = () => {
  const { toast } = useToast();

  useEffect(() => {
    const check = async () => {
      try {
        const titles = await takeReminders();
        if (titles.length === 0) return;
        const text = titles.join(', ');
        // Stays until it is closed, so nobody misses it
        toast({ title: 'Reminder', description: text, duration: Infinity });
        notify(text);
      } catch (error) {
        console.error('Could not check the reminders', error);
      }
    };

    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [toast]);

  return null;
};

export default ReminderWatcher;
