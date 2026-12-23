import { expect, test } from 'vitest'
import { normalisePhone } from './phone'

test.each([
  ['9876543210', '9876543210'],
  [' 98765 43210 ', '9876543210'],
  ['98765-43210', '9876543210'],
  ['+91 98765 43210', '9876543210'],
  ['919876543210', '9876543210'],
  ['09876543210', '9876543210'],
  // Starts with 91, but that is part of the number and not the country code.
  ['9198765432', '9198765432'],
  ['', null],
  ['12345', null],
  ['5876543210', null],
  ['98765432101', null],
  ['98765abcde', null],
])('normalisePhone(%j) gives %j', (input, expected) => {
  expect(normalisePhone(input)).toBe(expected)
})
