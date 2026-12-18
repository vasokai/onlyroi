import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

const BASE =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border font-medium whitespace-nowrap transition-[filter,border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  primary:
    'border-line-strong bg-[radial-gradient(50%_50%_at_50%_100%,var(--color-accent-hover)_0%,var(--color-accent)_100%)] text-on-accent shadow-cta hover:brightness-110',
  secondary: 'border-transparent bg-white/[0.06] text-ink hover:bg-white/10',
  ghost: 'border-transparent text-ink-medium hover:bg-white/8 hover:text-ink',
  danger: 'border-loss/30 bg-loss-soft text-loss hover:border-loss/60',
} as const;

const SIZES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-[52px] px-8 text-[18px]',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}
