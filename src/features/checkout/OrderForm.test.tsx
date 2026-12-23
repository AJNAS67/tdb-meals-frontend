import { screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { countOrders } from '@/api/orders'
import { useCartStore } from '@/features/cart/cartStore'
import { renderApp } from '@/test/renderApp'
import { orderFormSchema } from './orderFormSchema'

const field = (label: string) => screen.getByLabelText(label)

describe('order form', () => {
  beforeEach(() => useCartStore.getState().addMeal('pamba', 'pamba-breakfast'))

  test('shows a message next to each invalid field', async () => {
    const { user } = renderApp('/cart')
    await screen.findByLabelText('Dining hall')

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(field('Name')).toHaveAccessibleDescription('Enter your name.')
    expect(field('Phone number')).toHaveAccessibleDescription(/^Enter a 10-digit Indian mobile number\./)
    expect(field('Dining hall')).toHaveAccessibleDescription('Choose a dining hall.')
    expect(field('Date of the meals')).toHaveAccessibleDescription('Choose a date.')
    expect(screen.getByText('4 fields need attention.')).toBeInTheDocument()
    expect(field('Name')).toBeInvalid()
    expect(field('Name')).toHaveFocus()
  })

  test('offers only the dining halls of the cart’s centre', async () => {
    renderApp('/cart')

    const options = Array.from((await screen.findByLabelText<HTMLSelectElement>('Dining hall')).options)
    expect(options.map((option) => option.text)).toEqual([
      'Select a dining hall',
      'Main Dining Hall',
      'Riverside Dining Hall',
    ])
  })

  test('rejects a past date, then accepts the corrected form', async () => {
    const { user } = renderApp('/cart')
    await user.selectOptions(await screen.findByLabelText('Dining hall'), 'Main Dining Hall')
    await user.type(field('Name'), 'Lakshmi')
    await user.type(field('Phone number'), '+91 98765 43210')
    await user.type(field('Date of the meals'), '2020-01-01')
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(field('Date of the meals')).toHaveAccessibleDescription('The date cannot be in the past.')
    expect(countOrders()).toBe(0)

    await user.clear(field('Date of the meals'))
    await user.type(field('Date of the meals'), '2999-01-01')
    await user.click(screen.getByRole('button', { name: 'Place order' }))
    expect(await screen.findByRole('heading', { name: 'Order placed' })).toBeInTheDocument()
  })
})

describe('meal date at 00:30 on 24 December in India', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime('2026-12-23T19:00:00Z')
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const details = { name: 'Lakshmi', phone: '9876543210', diningHallId: 'pamba-main' }

  test('allows today, although it is still the 23rd in UTC', () => {
    expect(orderFormSchema.safeParse({ ...details, mealDate: '2026-12-24' }).success).toBe(true)
  })

  test('rejects yesterday', () => {
    expect(orderFormSchema.safeParse({ ...details, mealDate: '2026-12-23' }).success).toBe(false)
  })
})
