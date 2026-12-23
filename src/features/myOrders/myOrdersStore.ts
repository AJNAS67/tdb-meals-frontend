import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const MY_ORDERS_STORAGE_KEY = 'tdb-meals-my-orders'

/**
 * Only the keys of the orders placed on this device, newest first. The orders themselves come from
 * the API, so their status is current. A key is random, so nobody can guess another pilgrim's.
 */
const myOrdersSchema = z.object({ orderKeys: z.array(z.string()) })

interface MyOrdersState extends z.infer<typeof myOrdersSchema> {
  addOrderKey: (key: string) => void
}

export const useMyOrdersStore = create<MyOrdersState>()(
  persist(
    (set) => ({
      orderKeys: [],
      addOrderKey: (key) =>
        set(({ orderKeys }) => ({ orderKeys: [key, ...orderKeys.filter((saved) => saved !== key)] })),
    }),
    {
      name: MY_ORDERS_STORAGE_KEY,
      partialize: ({ orderKeys }) => ({ orderKeys }),
      // Storage can hold anything, so use the saved keys only if they have the right shape.
      merge: (saved, current) => ({ ...current, ...myOrdersSchema.safeParse(saved).data }),
    },
  ),
)

// As in the cart: load what another tab saved, so this tab does not save its old copy over it.
window.addEventListener('storage', (event) => {
  if (event.key === MY_ORDERS_STORAGE_KEY) void useMyOrdersStore.persist.rehydrate()
})
