import { useEffect, type Ref } from 'react'

interface PageHeadingProps {
  /** Also used as the browser tab title. */
  children: string
  ref?: Ref<HTMLHeadingElement>
}

/** The main heading of a page. It can receive focus, so the layout can move focus here on a page change. */
export function PageHeading({ children, ref }: PageHeadingProps) {
  useEffect(() => {
    document.title = `${children} | TDB Meal Coupons`
  }, [children])

  return (
    <h1 ref={ref} tabIndex={-1} className="text-2xl font-bold tracking-tight sm:text-3xl">
      {children}
    </h1>
  )
}
