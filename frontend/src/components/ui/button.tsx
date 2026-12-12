'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from './spinner';

export type ButtonVariant = 'primary' | 'default' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'destructive' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white shadow-warm hover:bg-brand-700 active:bg-brand-800',
  default: 'bg-brand-600 text-white shadow-warm hover:bg-brand-700 active:bg-brand-800',
  secondary: 'bg-brand-50 text-brand-900 hover:bg-brand-100 dark:bg-brand-900 dark:text-brand-100 dark:hover:bg-brand-800',
  outline: 'border border-border bg-card text-foreground hover:bg-brand-50 hover:text-brand-800 dark:hover:bg-brand-900/50 dark:hover:text-brand-100',
  ghost: 'text-foreground hover:bg-brand-50 hover:text-brand-800 dark:hover:bg-brand-900/50 dark:hover:text-brand-100',
  danger: 'bg-destructive text-destructive-foreground shadow-warm hover:bg-destructive/90 active:bg-destructive/80',
  destructive: 'bg-destructive text-destructive-foreground shadow-warm hover:bg-destructive/90 active:bg-destructive/80',
  link: 'text-primary underline-offset-4 hover:underline hover:text-brand-800 dark:hover:text-brand-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5',
  md: 'px-4 py-2',
  lg: 'px-6 py-3',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, icon, children, disabled, type = 'button', ...props }, ref) => {
    const showIcon = !!icon && !isLoading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled ?? isLoading}
        aria-busy={isLoading || undefined}
        aria-disabled={disabled ?? isLoading}
        className={cn(
          'inline-flex items-center justify-center rounded-xl h-10 px-4 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-ring focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
          variantClasses[variant],
          sizeClasses[size],
          showIcon && children ? 'gap-2' : '',
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <Spinner size="sm" />
        ) : showIcon ? (
          <span aria-hidden="true">{icon}</span>
        ) : null}
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
