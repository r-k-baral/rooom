'use client';

import { Palette } from 'lucide-react';

import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { THEMES } from '@/constants/themes';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

/** Lets each person choose the colours. The choice is kept in the browser. */
const ThemePicker = () => {
  const { theme, setTheme } = useTheme();

  return (
    <Popover>
      <PopoverTrigger
        aria-label="Change theme"
        title="Change theme"
        className="flex-center size-11 shrink-0 transition-opacity hover:opacity-70"
      >
        <Palette className="size-6" strokeWidth={1.8} aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        className="max-h-[var(--radix-popover-content-available-height)] w-[min(400px,calc(100vw-24px))] overflow-y-auto rounded-none"
      >
        <fieldset>
          <legend className="display mb-3 text-2xl">Theme</legend>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map(({ id, name }) => (
              <label
                key={id}
                className={cn(
                  'relative cursor-pointer border p-1.5 transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-focus',
                  id === theme
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-line hover:bg-soft',
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={id}
                  checked={id === theme}
                  onChange={() => setTheme(id)}
                  className="absolute size-px opacity-0"
                />
                {/* A small piece of the sign, in the colours of that theme */}
                <span data-theme={id} className="wall flex-center h-14" aria-hidden>
                  <span className="theme-o" />
                </span>
                <span className="block px-1 pb-0.5 pt-1.5 text-[15px] font-medium leading-tight">
                  {name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </PopoverContent>
    </Popover>
  );
};

export default ThemePicker;
