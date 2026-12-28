'use client';

import { Download } from 'lucide-react';

import { useToast } from './ui/use-toast';
import { useInstallApp } from '@/hooks/useInstallApp';
import { cn } from '@/lib/utils';

interface InstallButtonProps {
  className: string;
  labelClassName?: string;
}

const InstallButton = ({ className, labelClassName }: InstallButtonProps) => {
  const { toast } = useToast();
  const { way, install } = useInstallApp();

  if (!way) return null;

  const onClick = () => {
    if (way === 'button') {
      install().catch((error) => console.error('Could not install the app', error));
      return;
    }
    toast({
      title: 'Install Room',
      description: 'Press Share in your browser, then "Add to Home Screen".',
      duration: 15_000,
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      title="Install app"
      className={cn(className, 'text-left')}
    >
      <Download className="size-[22px] shrink-0" strokeWidth={1.8} aria-hidden />
      <span className={labelClassName}>Install app</span>
    </button>
  );
};

export default InstallButton;
