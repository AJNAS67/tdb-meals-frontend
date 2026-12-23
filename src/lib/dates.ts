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
