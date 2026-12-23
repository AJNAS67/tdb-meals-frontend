import { afterEach, describe, expect, test, vi } from 'vitest'
import { getCentres, getMeals } from './centres'
import { configureMockApi, parseFailureRate } from './config'
import { diningHalls } from './seed'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('mock network', () => {
  test.each([
    { random: 0, delayMs: 200 },
    { random: 0.5, delayMs: 600 },
    { random: 1, delayMs: 1000 },
  ])('waits $delayMs ms when the random number is $random', async ({ random, delayMs }) => {
    vi.useFakeTimers()
    vi.spyOn(Math, 'random').mockReturnValue(random)
    configureMockApi({ minDelayMs: 200, maxDelayMs: 1000 })
    const onDone = vi.fn()
    void getCentres().then(onDone)

    await vi.advanceTimersByTimeAsync(delayMs - 1)
    expect(onDone).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(onDone).toHaveBeenCalledOnce()
  })

  test('fails when the random number is below the failure rate', async () => {
    configureMockApi({ failureRate: 0.1 })
    const random = vi.spyOn(Math, 'random')

    random.mockReturnValue(0.09)
    await expect(getCentres()).rejects.toMatchObject({ code: 'NETWORK' })

    random.mockReturnValue(0.1)
    await expect(getCentres()).resolves.toHaveLength(2)
  })

  test('returns copies, so a screen cannot change the stored data', async () => {
    const [centre] = await getCentres()
    if (!centre) throw new Error('Expected a centre')
    centre.name = 'Changed'

    expect((await getCentres())[0]?.name).toBe('Pamba Pilgrim Centre')
  })
})

test.each([
  [undefined, 0.1],
  ['', 0.1],
  ['often', 0.1],
  ['2', 0.1],
  ['0', 0],
  ['0.5', 0.5],
  ['1', 1],
])('reads the failure rate setting %j as %d', (value, expected) => {
  expect(parseFailureRate(value)).toBe(expected)
})

test('every centre has 8 to 10 meals, one of them inactive, and 2 dining halls', async () => {
  for (const { id } of await getCentres()) {
    const meals = await getMeals(id)
    expect(meals.length).toBeGreaterThanOrEqual(8)
    expect(meals.length).toBeLessThanOrEqual(10)
    expect(meals.some((meal) => !meal.isActive)).toBe(true)
    expect(diningHalls.filter((hall) => hall.centreId === id)).toHaveLength(2)
  }
})

test('getMeals rejects an unknown centre', async () => {
  await expect(getMeals('unknown')).rejects.toMatchObject({ code: 'NOT_FOUND' })
})
