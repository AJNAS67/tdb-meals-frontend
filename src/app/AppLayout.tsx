import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { useEffect, useRef, type MouseEvent } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { Header } from './Header'

export function AppLayout() {
  const { pathname } = useLocation()
  const isPageLoading = useNavigation().state === 'loading'
  const lastPathname = useRef(pathname)
  const mainRef = useRef<HTMLElement>(null)

  // In a single-page app the browser does not announce a new page, so move focus to its heading.
  // The first page load is left to the browser, and a changed filter is not a new page.
  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    // ScrollRestoration decides the scroll position.
    mainRef.current?.querySelector('h1')?.focus({ preventScroll: true })
  }, [pathname])

  function skipToContent(event: MouseEvent) {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    // LazyMotion with "m" elements ships only the parts of Motion that the app uses.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          onClick={skipToContent}
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-3 focus:font-semibold focus:text-primary"
        >
          Skip to content
        </a>
        {isPageLoading && (
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-0 z-20 h-1 origin-left animate-progress bg-primary"
          />
        )}
        <Header />
        <main ref={mainRef} id="main" tabIndex={-1} className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 md:py-8">
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-6xl px-4 pb-6 text-sm">
          <p className="font-medium text-success">All meals are strictly vegetarian.</p>
        </footer>
        {/* A new page starts at the top, and Back returns to where the reader was. */}
        <ScrollRestoration />
      </MotionConfig>
    </LazyMotion>
  )
}
