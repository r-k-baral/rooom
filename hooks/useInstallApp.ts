import { useSyncExternalStore } from 'react';

// Only Chrome, Edge and similar browsers have this event
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}

// 'menu': the browser gives no button, so the person must use its own menu
type InstallWay = 'button' | 'ios' | 'menu' | undefined;

let installEvent: InstallEvent | undefined;
const listeners = new Set<() => void>();

const setInstallEvent = (event?: InstallEvent) => {
  installEvent = event;
  listeners.forEach((listener) => listener());
};

// The browser sends this once, often before the menu is on the page
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    setInstallEvent(event as InstallEvent);
  });
  window.addEventListener('appinstalled', () => setInstallEvent());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  // An iPad says that it is a Mac
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const getWay = (): InstallWay => {
  if (window.matchMedia('(display-mode: standalone)').matches) return undefined;
  if (installEvent) return 'button';
  return isIos() ? 'ios' : 'menu';
};

const install = async () => {
  const event = installEvent;
  // The browser allows each event to be used once
  setInstallEvent();
  await event?.prompt();
};

/** `way` is undefined if this window is the installed app. */
export const useInstallApp = () => {
  const way = useSyncExternalStore(subscribe, getWay, () => 'menu' as const);
  return { way, install };
};
