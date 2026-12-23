import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, createOrder, type CreateOrderRequest } from '@/api'
import { useCartStore } from '@/features/cart/cartStore'
import { useMyOrdersStore } from '@/features/myOrders/myOrdersStore'
import { confirmationSchema } from './confirmationSchema'

type OrderRequest = Omit<CreateOrderRequest, 'idempotencyKey'>

/** Places one order at a time, then shows the confirmation and empties the cart. */
export function usePlaceOrder() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clearCart = useCartStore((cart) => cart.clear)
  const addOrderKey = useMyOrdersStore((state) => state.addOrderKey)
  // A ref changes at once. The mutation's own state changes only on the next render,
  // which is too late to stop the second click of a double-click.
  const isSending = useRef(false)
  const lastAttempt = useRef({ details: '', key: '' })

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: async (order, { idempotencyKey }) => {
      // Keep only what the confirmation shows, so the phone number stays out of the browser history.
      const state = confirmationSchema.parse(order)
      // flushSync shows the confirmation before the cart is emptied, so no empty cart flashes up.
      await navigate('/confirmation', { replace: true, state, flushSync: true })
      clearCart()
      addOrderKey(idempotencyKey)
    },
    onError: (error) => {
      // The API refused the order, so the meals on screen may be out of date.
      if (isRefusal(error)) void queryClient.invalidateQueries({ queryKey: ['meals'] })
    },
    onSettled: () => {
      isSending.current = false
    },
  })

  function placeOrder(request: OrderRequest) {
    if (isSending.current) return
    isSending.current = true

    // Retrying the same order keeps its key, so the API cannot create it twice.
    const details = JSON.stringify(request)
    if (lastAttempt.current.details !== details) lastAttempt.current = { details, key: createKey() }
    mutation.mutate({ ...request, idempotencyKey: lastAttempt.current.key })
  }

  return {
    placeOrder,
    isPending: mutation.isPending,
    errorMessage: mutation.error ? describeError(mutation.error) : undefined,
  }
}

function isRefusal(error: Error): boolean {
  return error instanceof ApiError && error.code === 'INVALID'
}

function describeError(error: Error): string {
  return isRefusal(error)
    ? error.message
    : 'We could not place your order. Your cart and details are still here, so please try again.'
}

/** crypto.randomUUID() is missing on plain http, for example when testing on a phone over Wi-Fi. */
function createKey(): string {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}
