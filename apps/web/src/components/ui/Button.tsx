import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const styles: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-sm hover:bg-accent-hover active:translate-y-px transition-smooth hover-lift',
  secondary:
    'border border-line bg-surface-2 text-content hover:border-content-muted/40 hover:bg-surface-3 active:translate-y-px transition-smooth hover-lift',
  ghost:
    'bg-transparent text-content-muted hover:bg-surface-3 hover:text-content transition-smooth hover-lift',
  danger:
    'border border-red-500/30 bg-red-600/90 text-white hover:bg-red-600 transition-smooth hover-lift',
};

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
