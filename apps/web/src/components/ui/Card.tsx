import type { HTMLAttributes } from 'react';

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-line bg-surface-2 p-4 shadow-sm transition-smooth hover-lift ${className}`}
      {...props}
    />
  );
}
