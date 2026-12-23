import { screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, test } from 'vitest'
import { configureMockApi } from '@/api'
import { resetOrders } from '@/api/orders'
import { createSeedOrders } from '@/api/seedOrders'
import { addDays, todayInIndia } from '@/lib/dates'
import { renderApp } from '@/test/renderApp'

beforeEach(() => resetOrders(createSeedOrders(todayInIndia())))

const orderList = () => screen.getByRole('region', { name: 'Order list' })
const orderIds = () =>
  within(orderList())
    .getAllByRole('heading')
    .map((heading) => heading.textContent)
/** The status shown on each order of the page. */
const statuses = () =>
  within(orderList())
    .getAllByText(/^(Confirmed|Collected|Cancelled)$/)
    .map((badge) => badge.textContent)
const field = (label: string) => screen.getByLabelText(label)
const button = (name: string) => screen.getByRole('button', { name })

describe('orders list', () => {
  test('shows the date, pilgrim, meals, total and status of 10 orders per page', async () => {
    resetOrders(createSeedOrders('2026-12-23').slice(0, 1))
    renderApp('/orders')

    const order = (await screen.findByRole('heading', { name: 'TDB-000001' })).closest('li')
    expect(order).toHaveTextContent('16 December 2026')
    expect(order).toHaveTextContent('Lakshmi Nair')
    expect(order).toHaveTextContent('1 × Breakfast')
    expect(order).toHaveTextContent('₹40')
    expect(order).toHaveTextContent('Cancelled')
  })

  test('moves between pages and stops at the first', async () => {
    const { user, router } = renderApp('/orders')
    expect(await screen.findByText('50 orders')).toBeInTheDocument()
    const firstPage = orderIds()
    expect(firstPage).toHaveLength(10)
    expect(button('Previous')).toHaveAttribute('aria-disabled', 'true')

    await user.click(button('Next'))

    expect(await screen.findByText('Page 2 of 5')).toBeInTheDocument()
    expect(orderIds()).not.toContain(firstPage[0])
    expect(router.state.location.search).toBe('?page=2')
  })

  test('filtering by status shows only matching orders and goes back to page 1', async () => {
    const { user, router } = renderApp('/orders?page=3')
    await screen.findByText('Page 3 of 5')

    await user.selectOptions(field('Status'), 'Cancelled')
    await user.click(button('Search'))

    expect(await screen.findByText('9 orders')).toBeInTheDocument()
    expect(new Set(statuses())).toEqual(new Set(['Cancelled']))
    expect(router.state.location.search).toBe('?status=cancelled')
  })

  test('opening a saved address restores the filters and the page', async () => {
    renderApp('/orders?status=confirmed&phone=9000&page=2')

    expect(await screen.findByText(/^Page 2 of/)).toBeInTheDocument()
    expect(field('Status')).toHaveValue('confirmed')
    expect(field('Phone number')).toHaveValue('9000')
    expect(new Set(statuses())).toEqual(new Set(['Confirmed']))
  })

  test('ignores filters in the address that make no sense', async () => {
    renderApp('/orders?status=lost&date=yesterday&page=-2')

    expect(await screen.findByText('50 orders')).toBeInTheDocument()
    expect(screen.getByText('Page 1 of 5')).toBeInTheDocument()
  })

  test('searches by phone number, and Clear shows everything again', async () => {
    const { user } = renderApp('/orders')
    await screen.findByText('50 orders')

    await user.type(field('Phone number'), '+91 90000 00003{Enter}')
    expect(await screen.findByText('5 orders')).toBeInTheDocument()

    await user.click(button('Clear'))
    expect(await screen.findByText('50 orders')).toBeInTheDocument()
    expect(field('Phone number')).toHaveValue('')
  })

  test('Clear empties a search that was typed but not sent', async () => {
    const { user } = renderApp('/orders')
    await user.type(field('Phone number'), '123')

    await user.click(button('Clear'))

    expect(field('Phone number')).toHaveValue('')
  })

  test('a phone search without digits shows a message', async () => {
    const { user } = renderApp('/orders')

    await user.type(field('Phone number'), 'abc{Enter}')

    await waitFor(() =>
      expect(field('Phone number')).toHaveAccessibleDescription('Enter some digits of the phone number.'),
    )
  })

  test('Today shows only the orders for today', async () => {
    const { user, router } = renderApp('/orders')

    await user.click(button('Today'))

    await waitFor(() => expect(router.state.location.search).toBe(`?date=${todayInIndia()}`))
    expect(field('Date of the meals')).toHaveValue(todayInIndia())
  })

  test('says so when no order matches', async () => {
    renderApp('/orders?phone=12345')

    expect(await screen.findByText(/^No orders match/)).toBeInTheDocument()
  })

  test('a failed load shows an error, and Try again works', async () => {
    configureMockApi({ failureRate: 1 })
    const { user } = renderApp('/orders')
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the orders.')

    configureMockApi({ failureRate: 0 })
    await user.click(button('Try again'))
    expect(await screen.findByText('50 orders')).toBeInTheDocument()
  })
})

describe('cancelling an order', () => {
  /** Opens the dialog for the first order that can be cancelled. */
  async function openDialog(user: ReturnType<typeof renderApp>['user']) {
    const [cancel] = await screen.findAllByRole('button', { name: /^Cancel order TDB/ })
    if (!cancel) throw new Error('Expected an order that can be cancelled')
    const id = cancel.getAttribute('aria-label')?.replace('Cancel order ', '') ?? ''
    await user.click(cancel)
    const row = () => screen.getByRole('heading', { name: id }).closest('li')
    return { id, row, dialog: screen.getByRole('dialog', { name: `Cancel order ${id}?` }) }
  }

  test('a cancelled order shows as cancelled without reloading the page', async () => {
    const { user } = renderApp('/orders')
    const { id, row, dialog } = await openDialog(user)
    expect(row()).toHaveTextContent('Confirmed')

    await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))

    await waitFor(() => expect(row()).toHaveTextContent('Cancelled'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: `Cancel order ${id}` })).not.toBeInTheDocument()
    expect(screen.getByText(`Order ${id} is cancelled.`)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus()
  })

  test('Keep order changes nothing', async () => {
    const { user } = renderApp('/orders')
    const { row, dialog } = await openDialog(user)

    await user.click(within(dialog).getByRole('button', { name: 'Keep order' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(row()).toHaveTextContent('Confirmed')
  })

  test('a failed cancel keeps the dialog open, and trying again works', async () => {
    const { user } = renderApp('/orders')
    const { row, dialog } = await openDialog(user)
    configureMockApi({ failureRate: 1 })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('We could not cancel the order.')
    expect(row()).toHaveTextContent('Confirmed')

    configureMockApi({ failureRate: 0 })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel order' }))
    await waitFor(() => expect(row()).toHaveTextContent('Cancelled'))
  })
})

describe('collecting an order', () => {
  /** Opens the dialog for the first order of today. */
  async function openDialog(user: ReturnType<typeof renderApp>['user']) {
    const [collect] = await screen.findAllByRole('button', { name: /^Mark collected, order TDB/ })
    if (!collect) throw new Error('Expected an order that can be collected')
    const id = collect.getAttribute('aria-label')?.replace('Mark collected, order ', '') ?? ''
    await user.click(collect)
    const row = () => screen.getByRole('heading', { name: id }).closest('li')
    return { id, row, dialog: screen.getByRole('dialog', { name: `Mark order ${id} as collected?` }) }
  }

  test('a collected order shows as collected without reloading the page, and can no longer be changed', async () => {
    const { user } = renderApp(`/orders?date=${todayInIndia()}`)
    const { id, row, dialog } = await openDialog(user)
    expect(row()).toHaveTextContent('Confirmed')

    await user.click(within(dialog).getByRole('button', { name: 'Mark collected' }))

    await waitFor(() => expect(row()).toHaveTextContent('Collected'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: new RegExp(id) })).not.toBeInTheDocument()
    expect(screen.getByText(`Order ${id} is collected.`)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Orders' })).toHaveFocus()
  })

  test('an order for a later date can be cancelled but not collected', async () => {
    renderApp(`/orders?status=confirmed&date=${addDays(todayInIndia(), 1)}`)

    expect(await screen.findAllByRole('button', { name: /^Cancel order TDB/ })).not.toHaveLength(0)
    expect(screen.queryByRole('button', { name: /^Mark collected/ })).not.toBeInTheDocument()
  })

  test('Not yet changes nothing', async () => {
    const { user } = renderApp(`/orders?date=${todayInIndia()}`)
    const { row, dialog } = await openDialog(user)

    await user.click(within(dialog).getByRole('button', { name: 'Not yet' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(row()).toHaveTextContent('Confirmed')
  })

  test('a failed collection keeps the dialog open, and trying again works', async () => {
    const { user } = renderApp(`/orders?date=${todayInIndia()}`)
    const { row, dialog } = await openDialog(user)
    configureMockApi({ failureRate: 1 })
    await user.click(within(dialog).getByRole('button', { name: 'Mark collected' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('We could not mark the order as collected.')
    expect(row()).toHaveTextContent('Confirmed')

    configureMockApi({ failureRate: 0 })
    await user.click(within(dialog).getByRole('button', { name: 'Mark collected' }))
    await waitFor(() => expect(row()).toHaveTextContent('Collected'))
  })
})
