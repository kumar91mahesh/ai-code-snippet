import { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'default' | 'accent' | 'outline';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

const variants: Record<Variant, string> = {
  default: 'bg-surface-hover text-muted',
  accent: 'bg-accent/15 text-accent',
  outline: 'border border-border text-muted',
};

export default function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
