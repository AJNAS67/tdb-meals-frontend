import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { DateField } from './DateField'

function TestField({ initial = '', min }: { initial?: string; min?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <DateField label="Date" name="date" value={value} min={min} onChange={setValue} onBlur={() => {}} ref={null} />
  )
}

const day = (name: string) => screen.getByRole('button', { name })
const input = () => screen.getByLabelText('Date', { selector: 'input' })

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T06:00:00Z') })
})
afterEach(() => {
  vi.useRealTimers()
})

async function openCalendar(props: { initial?: string; min?: string } = {}) {
  const user = userEvent.setup()
  render(<TestField {...props} />)
  await user.click(day('Open calendar'))
  return user
}

test('picking a day fills the field and closes the calendar', async () => {
  const user = await openCalendar()
  await user.click(day('Friday, 25 December 2026'))

  expect(input()).toHaveValue('2026-12-25')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('days and months before the first allowed day cannot be chosen', async () => {
  const user = await openCalendar({ min: '2026-12-23' })
  expect(day('Tuesday, 22 December 2026')).toBeDisabled()
  expect(day('Wednesday, 23 December 2026')).toBeEnabled()

  await user.click(day('Previous month'))
  expect(screen.getByRole('heading', { name: 'December 2026' })).toBeInTheDocument()
  await user.keyboard('{Escape}')
})

test('the arrow and page keys move between days and months', async () => {
  const user = await openCalendar({ min: '2026-12-23' })
  expect(day('Wednesday, 23 December 2026')).toHaveFocus()

  await user.keyboard('{ArrowLeft}')
  expect(day('Wednesday, 23 December 2026')).toHaveFocus()
  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}')
  expect(day('Thursday, 7 January 2027')).toHaveFocus()
  await user.keyboard('{PageDown}{Enter}')
  expect(input()).toHaveValue('2027-02-07')
})

test('opens at the chosen date, and Clear empties it', async () => {
  const user = await openCalendar({ initial: '2027-03-10' })
  expect(day('Wednesday, 10 March 2027')).toHaveAttribute('aria-pressed', 'true')

  await user.click(day('Clear'))
  expect(input()).toHaveValue('')
})

test('Today picks today', async () => {
  const user = await openCalendar({ initial: '2027-03-10' })
  await user.click(day('Today'))
  expect(input()).toHaveValue('2026-12-23')
})

test('a year with too many digits does not break the calendar', async () => {
  await openCalendar({ initial: '12026-01-01' })
  expect(screen.getByRole('heading', { name: 'December 2026' })).toBeInTheDocument()
})
