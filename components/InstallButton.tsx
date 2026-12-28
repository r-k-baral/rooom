'use client';

import { Download } from 'lucide-react';

import { useToast } from './ui/use-toast';
import { useInstallApp } from '@/hooks/useInstallApp';

const HELP = {
  ios: 'Press Share in your browser, then "Add to Home Screen".',
  menu: 'Open the menu of your browser and choose "Install" or "Add to Home Screen". If you do not see it, Room may already be installed, or you can use Chrome or Edge.',
};

/** At the top of the front page. Hidden when Room runs as an app. */
const InstallButton = () => {
  const { toast } = useToast();
  const { way, install } = useInstallApp();

  if (!way) return null;

  const onClick = () => {
    if (way === 'button') {
      install().catch((error) => console.error('Could not install the app', error));
      return;
    }
    toast({ title: 'Install Room', description: HELP[way], duration: 15_000 });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Install app"
      className="flex min-h-11 shrink-0 items-center gap-2 border border-current px-3 text-base font-semibold transition-opacity hover:opacity-70 [@media(display-mode:standalone)]:hidden"
    >
      <Download className="size-5" strokeWidth={1.8} aria-hidden />
      <span className="max-[359px]:sr-only">
        Install<span className="max-sm:hidden"> app</span>
      </span>
    </button>
  );
};

export default InstallButton;
