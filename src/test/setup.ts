import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { configureMockApi } from '@/api'
import { resetOrders } from '@/api/orders'
import { useCartStore } from '@/features/cart/cartStore'

beforeEach(() => {
  // No waiting and no random failures, so tests never depend on chance.
  configureMockApi({ minDelayMs: 0, maxDelayMs: 0, failureRate: 0 })
  resetOrders()
  useCartStore.setState(useCartStore.getInitialState(), true)
})

afterEach(cleanup)

// jsdom does not have these two methods. Focus handling is checked in a real browser.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
}

// jsdom only prints a warning for this one.
window.scrollTo = () => undefined
