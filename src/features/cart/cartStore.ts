import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MAX_QUANTITY } from '@/api'

export const CART_STORAGE_KEY = 'tdb-meals-cart'

/** Names and prices are not stored, so the cart can never show an old price. */
const cartSchema = z.object({
  centreId: z.string().nullable(),
  lines: z.array(
    z.object({
      mealId: z.string(),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  ),
})

type Cart = z.infer<typeof cartSchema>
export type CartLine = Cart['lines'][number]

interface CartState extends Cart {
  /** Adds one meal. A meal from another centre starts a new cart, so ask the pilgrim first. */
  addMeal: (centreId: string, mealId: string) => void
  setQuantity: (mealId: string, quantity: number) => void
  removeMeal: (mealId: string) => void
  clear: () => void
}

const emptyCart: Cart = { centreId: null, lines: [] }

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      ...emptyCart,
      addMeal: (centreId, mealId) =>
        set((cart) => {
          const lines = cart.centreId === centreId ? cart.lines : []
          if (!lines.some((line) => line.mealId === mealId)) {
            return { centreId, lines: [...lines, { mealId, quantity: 1 }] }
          }
          return {
            lines: lines.map((line) =>
              line.mealId === mealId
                ? { mealId, quantity: Math.min(line.quantity + 1, MAX_QUANTITY) }
                : line,
            ),
          }
        }),
      setQuantity: (mealId, quantity) =>
        set((cart) => ({
          lines: cart.lines.map((line) => (line.mealId === mealId ? { mealId, quantity } : line)),
        })),
      removeMeal: (mealId) =>
        set((cart) => {
          const lines = cart.lines.filter((line) => line.mealId !== mealId)
          return lines.length > 0 ? { lines } : emptyCart
        }),
      clear: () => set(emptyCart),
    }),
    {
      name: CART_STORAGE_KEY,
      partialize: ({ centreId, lines }) => ({ centreId, lines }),
      // Storage can hold anything, so use the saved cart only if it has the right shape.
      merge: (saved, current) => ({ ...current, ...cartSchema.safeParse(saved).data }),
    },
  ),
)

// The browser sends this event when another tab changes the cart. Loading the new cart here
// stops this tab from saving its old copy over it later.
window.addEventListener('storage', (event) => {
  if (event.key === CART_STORAGE_KEY) void useCartStore.persist.rehydrate()
})

export function countMeals(lines: CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0)
}
