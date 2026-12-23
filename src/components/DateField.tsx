import { useState, type KeyboardEvent, type MouseEvent, type Ref } from 'react'
import { CalendarDialog } from './CalendarDialog'
import { Field, type FieldProps } from './Field'

interface DateFieldProps extends FieldProps {
  name: string
  /** YYYY-MM-DD, or empty. */
  value: string
  /** The first day that can be chosen in the calendar. A typed date still needs its own check. */
  min?: string
  onChange: (value: string) => void
  onBlur: () => void
  ref: Ref<HTMLInputElement>
}

/** A date that can be typed or picked from a calendar in the app's own style. */
export function DateField({ label, hint, error, value, min, onChange, ...inputProps }: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false)

  // The browser's own calendar cannot be styled. These two handlers open ours in its place.
  function handleClick(event: MouseEvent) {
    event.preventDefault()
    const { nativeEvent } = event
    // With a mouse, a click in the field is for typing. On a phone nothing can be typed here.
    if (nativeEvent instanceof PointerEvent && nativeEvent.pointerType === 'touch') setIsOpen(true)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== ' ' && event.key !== 'F4' && !(event.altKey && event.key === 'ArrowDown')) return
    event.preventDefault()
    setIsOpen(true)
  }

  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <div className="date-field relative">
          <input
            {...inputProps}
            {...control}
            className={`${control.className} pr-12`}
            type="date"
            min={min}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
          />
          <button
            type="button"
            aria-label="Open calendar"
            aria-haspopup="dialog"
            className="absolute right-0 bottom-0 flex size-11 cursor-pointer items-center justify-center rounded-lg text-primary"
            onClick={() => setIsOpen(true)}
          >
            <CalendarIcon />
          </button>
          {isOpen && (
            <CalendarDialog
              label={label}
              value={value}
              min={min}
              onSelect={(date) => {
                onChange(date)
                setIsOpen(false)
              }}
              onClose={() => setIsOpen(false)}
            />
          )}
        </div>
      )}
    </Field>
  )
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 2v5M16 2v5" strokeLinecap="round" />
    </svg>
  )
}
