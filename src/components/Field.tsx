import { useId, type ReactNode } from 'react'

export interface FieldProps {
  label: string
  hint?: string
  error?: string
}

/** What the input or select needs so that its label, hint and error are linked to it. */
interface ControlProps {
  id: string
  className: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
}

/** The label, hint and error around one form control. */
export function Field(props: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const { label, hint, error, children } = props
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ')

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        // Text is 16 px so iPhones do not zoom in on focus.
        className: `mt-1 block min-h-11 w-full rounded-lg border bg-surface px-3 py-2 text-base text-ink ${
          error ? 'border-danger' : 'border-line'
        }`,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
