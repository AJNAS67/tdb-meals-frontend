const variants = {
  primary: 'bg-primary text-surface shadow-card hover:bg-primary-dark',
  secondary: 'border border-primary bg-surface text-primary hover:bg-primary-soft',
}

export type ButtonVariant = keyof typeof variants

/** The shared look of buttons and of links that look like buttons. */
export function buttonStyles(variant: ButtonVariant): string {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold transition duration-150 motion-safe:not-aria-disabled:active:scale-97 ${variants[variant]}`
}
