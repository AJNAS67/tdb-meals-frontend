import type { RouteObject } from 'react-router'
import { CartPage } from '@/features/cart/CartPage'
import { ConfirmationPage } from '@/features/checkout/ConfirmationPage'
import { MealsPage } from '@/features/meals/MealsPage'
import { AppLayout } from './AppLayout'
import { ErrorPage } from './ErrorPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <MealsPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'confirmation', element: <ConfirmationPage /> },
    ],
  },
]
