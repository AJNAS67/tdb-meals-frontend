import { expect, test } from 'vitest'
import { addDays, addMonths, getMonthWeeks } from './dates'

test('addDays crosses the end of a month and a year', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
})

test.each([
  ['2026-12-23', 1, '2027-01-23'],
  ['2026-01-31', 1, '2026-02-28'],
  ['2028-03-31', -1, '2028-02-29'],
  ['2026-01-15', -1, '2025-12-15'],
])('addMonths(%s, %i) gives %s', (date, months, expected) => {
  expect(addMonths(date, months)).toBe(expected)
})

test('a month is shown under the right weekdays', () => {
  const weeks = getMonthWeeks('2026-12-23')
  // 1 December 2026 is a Tuesday.
  expect(weeks[0]).toEqual([null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'])
  expect(weeks.flat().filter(Boolean)).toHaveLength(31)
})
