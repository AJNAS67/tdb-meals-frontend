import type { ComponentProps } from 'react'

/** Defaults to type="button" so it never submits a form by accident. */
export function Button({ type = 'button', className = '', ...props }: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={`min-h-11 cursor-pointer rounded-lg bg-primary px-4 py-2 font-semibold text-surface hover:bg-primary-dark ${className}`}
      {...props}
    />
  )
}
