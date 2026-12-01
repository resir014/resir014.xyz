import { cva } from 'class-variance-authority';
import * as React from 'react';

export type BadgeVariants = 'default' | 'minimal';
export type BadgeColorScheme = 'neutral' | 'primary' | 'secondary' | 'accent' | 'success' | 'error';
export type BadgeSizes = 'md' | 'lg';

const minimalColors = {
  neutral: 'text-white',
  primary: 'text-primary-400',
  secondary: 'text-secondary-400',
  accent: 'text-accent-400',
  success: 'text-success-400',
  error: 'text-error-400',
} satisfies Record<BadgeColorScheme, string>;

const defaultColors = {
  neutral: 'text-neutral-100 bg-neutral-500/25',
  primary: 'text-neutral-100 bg-primary-500/25',
  secondary: 'text-neutral-100 bg-secondary-500/25',
  accent: 'text-neutral-100 bg-accent-500/25',
  success: 'text-neutral-100 bg-success-500/25',
  error: 'text-neutral-100 bg-error-500/25',
} satisfies Record<BadgeColorScheme, string>;

export const badgeVariants = cva('inline-flex items-center rounded-sm font-medium', {
  variants: {
    variant: {
      default: '',
      minimal: 'py-0.5',
    } satisfies Record<BadgeVariants, string>,
    size: {
      md: 'text-xs',
      lg: 'text-sm',
    } satisfies Record<BadgeSizes, string>,
    colorScheme: {
      neutral: '',
      primary: '',
      secondary: '',
      accent: '',
      success: '',
      error: '',
    } satisfies Record<BadgeColorScheme, string>,
  },
  compoundVariants: [
    { variant: 'default', size: 'md', class: 'px-2 py-0.5' },
    { variant: 'default', size: 'lg', class: 'px-2.5 py-0.5' },
    { variant: 'minimal', colorScheme: 'neutral', class: minimalColors.neutral },
    { variant: 'minimal', colorScheme: 'primary', class: minimalColors.primary },
    { variant: 'minimal', colorScheme: 'secondary', class: minimalColors.secondary },
    { variant: 'minimal', colorScheme: 'accent', class: minimalColors.accent },
    { variant: 'minimal', colorScheme: 'success', class: minimalColors.success },
    { variant: 'minimal', colorScheme: 'error', class: minimalColors.error },
    { variant: 'default', colorScheme: 'neutral', class: defaultColors.neutral },
    { variant: 'default', colorScheme: 'primary', class: defaultColors.primary },
    { variant: 'default', colorScheme: 'secondary', class: defaultColors.secondary },
    { variant: 'default', colorScheme: 'accent', class: defaultColors.accent },
    { variant: 'default', colorScheme: 'success', class: defaultColors.success },
    { variant: 'default', colorScheme: 'error', class: defaultColors.error },
  ],
  defaultVariants: {
    variant: 'default',
    size: 'md',
    colorScheme: 'neutral',
  },
});

/** The dot shown before a `minimal` badge's label. */
export const badgeDotVariants = cva('mr-1.5 h-2 w-2', {
  variants: {
    colorScheme: minimalColors,
  },
  defaultVariants: {
    colorScheme: 'neutral',
  },
});

export interface BadgeProps extends React.ComponentPropsWithoutRef<'span'> {
  variant?: BadgeVariants;
  colorScheme?: BadgeColorScheme;
  size?: BadgeSizes;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, className, variant, colorScheme, size, ...rest }, ref) => {
    return (
      <span
        ref={ref}
        className={badgeVariants({ variant, colorScheme, size, className })}
        {...rest}
      >
        {variant === 'minimal' ? (
          <svg className={badgeDotVariants({ colorScheme })} fill="currentColor" viewBox="0 0 8 8">
            <circle cx={4} cy={4} r={3} />
          </svg>
        ) : null}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
