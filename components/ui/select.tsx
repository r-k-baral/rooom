import { SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/utils';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly { value: string; label: string }[];
}

/** The list of the browser itself, which works well on phones. */
export const Select = ({ options, className, ...props }: SelectProps) => (
  <select
    className={cn(
      'h-12 min-w-0 cursor-pointer border border-muted bg-field px-3 text-base text-ink',
      className,
    )}
    {...props}
  >
    {options.map(({ value, label }) => (
      <option key={value} value={value}>
        {label}
      </option>
    ))}
  </select>
);
