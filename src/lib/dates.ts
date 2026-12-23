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

const longDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long', timeZone: 'UTC' })

/** Formats a YYYY-MM-DD date, for example "24 December 2026". */
export function formatDate(date: string): string {
  // Read and formatted in UTC, so the day cannot shift with the device's time zone.
  return longDate.format(new Date(`${date}T00:00:00Z`))
}
