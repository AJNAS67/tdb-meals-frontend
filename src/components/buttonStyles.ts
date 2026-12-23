const variants = {
  primary: 'bg-primary text-surface hover:bg-primary-dark',
  secondary: 'border border-primary bg-surface text-primary hover:bg-primary-soft',
}

export type ButtonVariant = keyof typeof variants

/** The shared look of buttons and of links that look like buttons. */
export function buttonStyles(variant: ButtonVariant): string {
  return `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold ${variants[variant]}`
}
