/**
 * Turns an Indian mobile number into its 10 digits, or null if it is not one.
 * Accepts spaces, hyphens and a leading +91, 91 or 0.
 */
export function normalisePhone(input: string): string | null {
  const compact = input.replace(/[\s-]/g, '')
  return /^(?:\+?91|0)?([6-9]\d{9})$/.exec(compact)?.[1] ?? null
}
