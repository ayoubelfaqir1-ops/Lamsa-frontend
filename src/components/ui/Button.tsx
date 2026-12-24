import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/lib/cx';

type Look = 'primary' | 'secondary' | 'white' | 'outline-white';
type Size = 'md' | 'sm';

const LOOKS: Record<Look, string> = {
  primary: 'bg-ink text-white hover:bg-ink-soft',
  secondary: 'bg-white text-ink shadow-[inset_0_0_0_1px_var(--color-ink)] hover:bg-photo',
  white: 'bg-white text-ink hover:bg-soft',
  'outline-white': 'text-white shadow-[inset_0_0_0_1px_#fff] hover:bg-white hover:text-ink',
};
const SIZES: Record<Size, string> = { md: 'min-h-[50px] px-7', sm: 'min-h-11 px-[18px]' };

interface Shared {
  look?: Look;
  size?: Size;
  className?: string;
  children: ReactNode;
}

const classes = (look: Look, size: Size, className?: string) =>
  cx(
    'inline-flex items-center justify-center gap-2.5 text-center font-semibold transition-colors disabled:opacity-50',
    LOOKS[look],
    SIZES[size],
    className,
  );

export function Button({
  look = 'primary',
  size = 'md',
  busy = false,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}: Shared & { busy?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} disabled={disabled || busy} aria-busy={busy} className={classes(look, size, className)} {...rest}>
      {busy ? 'One moment…' : children}
    </button>
  );
}

export function ButtonLink({ look = 'primary', size = 'md', className, children, to }: Shared & { to: string }) {
  return (
    <Link to={to} className={classes(look, size, className)}>
      {children}
    </Link>
  );
}
