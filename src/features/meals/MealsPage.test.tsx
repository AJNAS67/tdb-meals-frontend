import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { configureMockApi } from '@/api'
import { useCartStore } from '@/features/cart/cartStore'
import { renderApp } from '@/test/renderApp'

async function findMealNames() {
  const list = await screen.findByRole('list')
  return within(list)
    .getAllByRole('heading')
    .map((heading) => heading.textContent)
}

describe('meals list', () => {
  test('shows the meals and prices of the centre the pilgrim picks', async () => {
    const { user, router } = renderApp()

    await user.selectOptions(await screen.findByLabelText('Pilgrim centre'), 'Nilakkal Pilgrim Centre')

    expect(await screen.findByRole('heading', { name: 'Appam and Vegetable Stew' })).toBeInTheDocument()
    expect(screen.getByText('₹55')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?centre=nilakkal')
  })

  test('typing "lun" shows Veg Lunch Thali and hides meals that do not match', async () => {
    const { user } = renderApp('/?centre=pamba')
    expect(await findMealNames()).toContain('Breakfast')

    await user.type(screen.getByLabelText('Search meals'), ' lun')

    expect(await findMealNames()).toEqual(['Veg Lunch Thali'])
    expect(screen.getByText('1 meal')).toBeInTheDocument()
  })

  test('does not offer inactive meals', async () => {
    renderApp('/?centre=pamba')

    expect(await findMealNames()).not.toContain('Festival Lunch Sadya')
  })

  test('says so when no meal matches', async () => {
    const { user } = renderApp('/?centre=pamba')
    await findMealNames()

    await user.type(screen.getByLabelText('Search meals'), 'pizza')

    expect(screen.getByText(/No meals match “pizza”/)).toBeInTheDocument()
  })

  test('shows progress while meals load', async () => {
    renderApp('/?centre=pamba')

    expect(await screen.findByText('Loading meals…')).toBeInTheDocument()
    expect(await findMealNames()).not.toHaveLength(0)
    expect(screen.queryByText('Loading meals…')).not.toBeInTheDocument()
  })

  test.each(['/', '/?centre=unknown'])('shows the first centre when %s names none', async (url) => {
    renderApp(url)

    expect(await screen.findByLabelText('Pilgrim centre')).toHaveDisplayValue('Pamba Pilgrim Centre')
    expect(await findMealNames()).toContain('Masala Dosa')
  })

  test('starts with the centre of the cart, unless the URL names another', async () => {
    useCartStore.getState().addMeal('nilakkal', 'nilakkal-dinner')
    const { router } = renderApp()
    expect(await screen.findByLabelText('Pilgrim centre')).toHaveDisplayValue('Nilakkal Pilgrim Centre')

    await act(() => router.navigate('/?centre=pamba'))

    expect(screen.getByLabelText('Pilgrim centre')).toHaveDisplayValue('Pamba Pilgrim Centre')
  })
})

describe('failed loads', () => {
  test('a failed centres load shows an error, and Try again works', async () => {
    configureMockApi({ failureRate: 1 })
    const { user } = renderApp()
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the pilgrim centres.')

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByLabelText('Pilgrim centre')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('a failed meals load shows an error, and Try again works without losing focus', async () => {
    const { user } = renderApp()
    const centrePicker = await screen.findByLabelText('Pilgrim centre')
    configureMockApi({ failureRate: 1 })
    await user.selectOptions(centrePicker, 'Nilakkal Pilgrim Centre')
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not load the meals.')

    configureMockApi({ failureRate: 0 })
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await findMealNames()).toContain('Veg Lunch Thali')
    await waitFor(() => expect(screen.getByRole('region', { name: 'Meals' })).toHaveFocus())
  })
})

test('keeps showing loaded meals when a background refresh fails', async () => {
  const { queryClient } = renderApp('/?centre=pamba')
  await findMealNames()

  configureMockApi({ failureRate: 1 })
  await queryClient.refetchQueries({ queryKey: ['meals'] })
  await waitFor(() => expect(queryClient.isFetching()).toBe(0))
  // The query library updates the screen a moment after the request ends.
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)))

  expect(queryClient.getQueryState(['meals', 'pamba'])?.status).toBe('error')
  expect(await findMealNames()).toContain('Masala Dosa')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('an unknown address shows a not found page', async () => {
  renderApp('/nowhere')

  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
})
