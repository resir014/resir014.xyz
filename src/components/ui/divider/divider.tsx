/* eslint-disable jsx-a11y/prefer-tag-over-role */
import { cva } from 'class-variance-authority';
import * as React from 'react';

export type DividerSizes = 'md' | 'lg';
export type DividerAlignments = 'center' | 'left';

export const dividerVariants = cva('flex items-center', {
  variants: {
    size: {
      md: 'space-x-4',
      lg: 'space-x-9',
    } satisfies Record<DividerSizes, string>,
    align: {
      center: 'justify-center',
      left: 'justify-start',
    } satisfies Record<DividerAlignments, string>,
  },
  defaultVariants: {
    size: 'md',
    align: 'center',
  },
});

export const dividerDotVariants = cva('text-primary-400', {
  variants: {
    size: {
      md: 'h-1 w-1',
      lg: 'h-2 w-2',
    } satisfies Record<DividerSizes, string>,
  },
  defaultVariants: {
    size: 'md',
  },
});

export interface DividerProps extends React.ComponentPropsWithoutRef<'div'> {
  size?: DividerSizes;
  align?: DividerAlignments;
}

const DividerDot: React.FC<Pick<DividerProps, 'size'>> = ({ size }) => {
  return (
    <svg className={dividerDotVariants({ size })} fill="currentColor" viewBox="0 0 8 8">
      <circle cx="4" cy="4" r="4" />
    </svg>
  );
};

export const Divider = React.forwardRef<HTMLDivElement, DividerProps>(
  ({ className, size, align, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        role="separator"
        className={dividerVariants({ size, align, className })}
        {...rest}
      >
        <DividerDot size={size} />
        <DividerDot size={size} />
        <DividerDot size={size} />
      </div>
    );
  }
);

Divider.displayName = 'Divider';
