import type { ComponentProps } from 'react'

const variants = {
  primary: 'bg-primary text-surface hover:bg-primary-dark',
  secondary: 'border border-primary bg-surface text-primary hover:bg-canvas',
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof variants
}

/** Defaults to type="button" so it never submits a form by accident. */
export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 cursor-pointer rounded-lg px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}
