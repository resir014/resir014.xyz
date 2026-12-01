import { cva } from 'class-variance-authority';

export type MessageBoxVariant = 'default' | 'primary' | 'success' | 'warning' | 'error';

export const messageBoxVariants = cva('relative p-4 overflow-hidden rounded-md border', {
  variants: {
    variant: {
      default: 'border-neutral-500 bg-neutral-500/25',
      primary: 'border-primary-500 bg-primary-500/25',
      success: 'border-success-500 bg-success-500/25',
      // The brand has no warning role, so warnings use the accent colour (Hazard Amber).
      warning: 'border-accent-500 bg-accent-500/25',
      error: 'border-error-500 bg-error-500/25',
    } satisfies Record<MessageBoxVariant, string>,
  },
  defaultVariants: {
    variant: 'default',
  },
});

/**
 * Resolves the classes of a `MessageBox`. Also used by the Markdown pipeline to style Callouts
 * authored as raw `<div class="message">` HTML.
 */
export function messageBoxClassName(variant: MessageBoxVariant = 'default', className?: string) {
  return messageBoxVariants({ variant, className });
}
