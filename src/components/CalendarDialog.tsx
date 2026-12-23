import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { flushSync } from 'react-dom'
import { addDays, addMonths, formatFullDate, formatMonth, getMonthWeeks, todayInIndia } from '@/lib/dates'
import { Button } from './Button'

const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const FIRST_DATE = '1900-01-01'
const LAST_DATE = '2999-12-31'

/** Where each key moves to from the current day. */
const keyMoves: Record<string, (date: string) => string> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  PageUp: (date) => addMonths(date, -1),
  PageDown: (date) => addMonths(date, 1),
}

interface CalendarDialogProps {
  /** What the date is for, for example "Date of the meals". */
  label: string
  /** The chosen date as YYYY-MM-DD, or empty. */
  value: string
  min?: string
  /** Called with the new date, or with an empty text to clear it. */
  onSelect: (date: string) => void
  onClose: () => void
}

/** A month to pick a day from. Render it only while it should be open. */
export function CalendarDialog({ label, value, min = FIRST_DATE, onSelect, onClose }: CalendarDialogProps) {
  const today = todayInIndia()
  // The day that the arrow keys start from. Its month is the one shown.
  // A year typed with 5 or 6 digits cannot be shown, so start from today instead.
  const [activeDay, setActiveDay] = useState(() => keepInRange(/^\d{4}-/.test(value) ? value : today, min))
  const dialogRef = useRef<HTMLDialogElement>(null)
  const monthId = useId()

  const isFirstMonth = activeDay.slice(0, 7) <= min.slice(0, 7)
  const isLastMonth = activeDay.slice(0, 7) >= LAST_DATE.slice(0, 7)

  // A layout effect, so close() runs before the dialog leaves the page and focus can return.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    focusActiveDay(dialog)
    return () => dialog?.close()
  }, [])

  function handleKeyDown(event: KeyboardEvent) {
    const move = keyMoves[event.key]
    if (!move) return
    event.preventDefault()
    // flushSync draws the new month first, so its day is there to receive focus.
    flushSync(() => setActiveDay(keepInRange(move(activeDay), min)))
    focusActiveDay(dialogRef.current)
  }

  function showMonth(change: number) {
    setActiveDay(keepInRange(addMonths(activeDay, change), min))
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={onClose}
      // A click outside closes it. Browsers without closedby still have the Close button.
      closedby="any"
      className="calendar-dialog m-auto w-[calc(100%-2rem)] max-w-88 rounded-2xl border border-line/60 bg-surface p-2 text-ink shadow-raised backdrop:bg-ink/50"
    >
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          className="w-11 text-2xl leading-none"
          aria-label="Previous month"
          aria-disabled={isFirstMonth}
          onClick={() => !isFirstMonth && showMonth(-1)}
        >
          ‹
        </Button>
        <h2 id={monthId} aria-live="polite" className="font-bold">
          {formatMonth(activeDay)}
        </h2>
        <Button
          variant="secondary"
          className="w-11 text-2xl leading-none"
          aria-label="Next month"
          aria-disabled={isLastMonth}
          onClick={() => !isLastMonth && showMonth(1)}
        >
          ›
        </Button>
      </div>
      <table role="grid" aria-labelledby={monthId} className="my-2 w-full table-fixed text-center">
        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th key={weekday} scope="col" aria-label={weekday} className="py-1 text-sm font-medium text-muted">
                {weekday.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {getMonthWeeks(activeDay).map((week, index) => (
            <tr key={index} className="h-11">
              {week.map((day, weekday) => (
                <td key={weekday} className="p-0">
                  {day && (
                    <button
                      type="button"
                      aria-label={formatFullDate(day)}
                      aria-pressed={day === value}
                      aria-current={day === today ? 'date' : undefined}
                      disabled={day < min}
                      // Tab stops once in the grid. The arrow keys move between the days.
                      tabIndex={day === activeDay ? 0 : -1}
                      onKeyDown={handleKeyDown}
                      onClick={() => onSelect(day)}
                      className={`h-11 w-full cursor-pointer rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${describeLook(day === value, day === today)}`}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between gap-2">
        <Button variant="secondary" onClick={() => onSelect('')}>
          Clear
        </Button>
        <Button variant="secondary" onClick={() => onSelect(today)}>
          Today
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </dialog>
  )
}

function focusActiveDay(dialog: HTMLDialogElement | null): void {
  dialog?.querySelector<HTMLElement>('td [tabindex="0"]')?.focus()
}

function keepInRange(date: string, min: string): string {
  if (date < min) return min
  return date > LAST_DATE ? LAST_DATE : date
}

function describeLook(isChosen: boolean, isToday: boolean): string {
  if (isChosen) return 'bg-primary font-bold text-surface'
  return isToday ? 'border-2 border-primary font-bold text-primary hover:bg-canvas' : 'hover:bg-canvas'
}
