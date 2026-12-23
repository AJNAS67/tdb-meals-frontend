export interface MockApiConfig {
  minDelayMs: number
  maxDelayMs: number
  /** 0 = never fail, 1 = always fail. */
  failureRate: number
}

const DEFAULT_FAILURE_RATE = 0.1

/** Reads the rate from an environment variable; anything unusable gives the default. */
export function parseFailureRate(value: string | undefined): number {
  if (value === undefined || value.trim() === '') return DEFAULT_FAILURE_RATE
  const rate = Number(value)
  return rate >= 0 && rate <= 1 ? rate : DEFAULT_FAILURE_RATE
}

let config: MockApiConfig = {
  minDelayMs: 200,
  maxDelayMs: 1000,
  failureRate: parseFailureRate(import.meta.env.VITE_MOCK_FAILURE_RATE),
}

export function getMockApiConfig(): MockApiConfig {
  return config
}

/** Changes the mock network while the app runs. Used by tests and live demos. */
export function configureMockApi(changes: Partial<MockApiConfig>): void {
  config = { ...config, ...changes }
}
