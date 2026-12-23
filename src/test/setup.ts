import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { configureMockApi } from '@/api'

// No waiting and no random failures, so tests never depend on chance.
beforeEach(() => configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 }))

afterEach(cleanup)
