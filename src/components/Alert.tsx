import type { ReactNode } from 'react'

interface AlertProps {
  message: string
  /** An action, such as a Try again button. */
  children?: ReactNode
}

/** An error box that screen readers announce as soon as it appears. */
export function Alert({ message, children }: AlertProps) {
  return (
    <div role="alert" className="space-y-3 rounded-lg border border-danger bg-danger-soft p-4">
      <p className="font-medium text-danger">{message}</p>
      {children}
    </div>
  )
}
