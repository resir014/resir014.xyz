import { cva } from 'class-variance-authority';
import * as React from 'react';

export type AvatarSizes = 64 | 96;

export const avatarVariants = cva('relative rounded-full border-2 border-white overflow-hidden', {
  variants: {
    size: {
      64: 'w-16 h-16',
      96: 'w-24 h-24',
    } satisfies Record<AvatarSizes, string>,
  },
  defaultVariants: {
    size: 64,
  },
});

export interface AvatarProps extends React.ComponentPropsWithoutRef<'div'> {
  size?: AvatarSizes;
  alt?: string;
  src: string;
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ src, className, size, ...rest }, ref) => {
    return (
      <div className={avatarVariants({ size, className })} ref={ref} {...rest}>
        <img src={src} alt="" className="absolute inset-0 size-full" />
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';
