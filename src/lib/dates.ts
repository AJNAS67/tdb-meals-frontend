const indianDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * Today's date in India as YYYY-MM-DD, whatever time zone the device uses.
 * toISOString() would use UTC, which is still yesterday until 5:30 am in India.
 */
export function todayInIndia(now: Date = new Date()): string {
  const parts = Object.fromEntries(indianDate.formatToParts(now).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

/** The date this many days later, or earlier when negative. */
export function addDays(date: string, days: number): string {
  const result = parseDate(date)
  result.setUTCDate(result.getUTCDate() + days)
  return toDateString(result)
}

/** The same day in another month. 31 January plus one month gives the last day of February. */
export function addMonths(date: string, months: number): string {
  const result = parseDate(date)
  const day = result.getUTCDate()
  result.setUTCMonth(result.getUTCMonth() + months)
  // JavaScript moves "31 February" into March. Day 0 is the last day of the month before.
  if (result.getUTCDate() !== day) result.setUTCDate(0)
  return toDateString(result)
}

/** The month of this date as 6 weeks from Sunday to Saturday. Days of other months are null. */
export function getMonthWeeks(date: string): (string | null)[][] {
  const month = date.slice(0, 7)
  const firstDay = `${month}-01`
  const firstCell = addDays(firstDay, -parseDate(firstDay).getUTCDay())

  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = addDays(firstCell, week * 7 + weekday)
      return day.startsWith(month) ? day : null
    }),
  )
}

// Dates are read and formatted in UTC, so the day cannot shift with the device's time zone.
function parseDate(date: string): Date {
  return new Date(`${date}T00:00:00Z`)
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10)
}

const longDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' })

/** Formats a YYYY-MM-DD date, for example "24 December 2026". */
export function formatDate(date: string): string {
  return longDate.format(parseDate(date))
}

const fullDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone: 'UTC' })

/** Formats a date with its weekday, for example "Thursday, 24 December 2026". */
export function formatFullDate(date: string): string {
  return fullDate.format(parseDate(date))
}

const monthAndYear = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/** Formats the month of a date, for example "December 2026". */
export function formatMonth(date: string): string {
  return monthAndYear.format(parseDate(date))
}
