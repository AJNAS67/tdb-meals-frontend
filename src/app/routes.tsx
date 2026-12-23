import type { RouteObject } from 'react-router'
import { ConfirmationPage } from '@/features/checkout/ConfirmationPage'
import { MealsPage } from '@/features/meals/MealsPage'
import { AppLayout } from './AppLayout'
import { ErrorPage } from './ErrorPage'
import { PageSkeleton } from './PageSkeleton'

/**
 * Pages with "lazy" are downloaded when they are first opened, so the meals show sooner.
 * The confirmation is not one of them: after an order is placed, a failed download must not hide it.
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <MealsPage /> },
      {
        path: 'cart',
        HydrateFallback: PageSkeleton,
        lazy: async () => ({ Component: (await import('@/features/cart/CartPage')).CartPage }),
      },
      { path: 'confirmation', element: <ConfirmationPage /> },
      {
        path: 'my-orders',
        HydrateFallback: PageSkeleton,
        lazy: async () => ({ Component: (await import('@/features/myOrders/MyOrdersPage')).MyOrdersPage }),
      },
      {
        path: 'orders',
        HydrateFallback: PageSkeleton,
        lazy: async () => ({ Component: (await import('@/features/orders/OrdersPage')).OrdersPage }),
      },
    ],
  },
]
