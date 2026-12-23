import { getMockApiConfig } from './config'
import { ApiError } from './errors'

/**
 * Runs a mock API handler as if it were a network call: it waits a random time,
 * then sometimes fails. The result is a copy, so callers cannot change the mock's data.
 */
export async function simulateNetwork<T>(handler: () => T): Promise<T> {
  const { minDelayMs, maxDelayMs, failureRate } = getMockApiConfig()
  const delayMs = minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
  await new Promise((resolve) => setTimeout(resolve, delayMs))

  if (Math.random() < failureRate) {
    throw new ApiError('NETWORK', 'The network request failed.')
  }
  return structuredClone(handler())
}
