import { useReducedMotion, type Variants } from 'motion/react'
import * as m from 'motion/react-m'
import { useState, type ReactNode } from 'react'

/** Seconds between one element and the next. */
const STEP = 0.06
/** Later elements share the last turn, so a long list never keeps anyone waiting. */
const MAX_STEPS = 8
/** Elements seen within this many milliseconds were on screen from the start, so they take turns. */
const TAKE_TURNS_MS = 300

interface Turn {
  order: number
  mountedAt: number
}

const variants: Variants = {
  hidden: { opacity: 0, y: 16 },
  // Worked out when the element comes into view. One reached by scrolling appears without a wait.
  visible: ({ order, mountedAt }: Turn) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
      delay: performance.now() - mountedAt < TAKE_TURNS_MS ? Math.min(order, MAX_STEPS) * STEP : 0,
    },
  }),
  // Only used inside AnimatePresence. The elements below move up as this one closes.
  removed: { opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden', transition: { duration: 0.2 } },
}

function useReveal(order: number) {
  const [mountedAt] = useState(() => performance.now())
  const prefersReducedMotion = useReducedMotion()

  return {
    variants,
    custom: { order, mountedAt } satisfies Turn,
    // With reduced motion everything is simply there, also below the fold.
    initial: prefersReducedMotion ? false : 'hidden',
    whileInView: 'visible',
    exit: 'removed',
    viewport: { once: true },
  }
}

interface RevealProps {
  /** Its turn from the top of the page or list, starting at 0. */
  order?: number
  className?: string
  children: ReactNode
}

/** A block of a page that fades in and slides up when it comes into view. */
export function Reveal({ order = 0, className, children }: RevealProps) {
  return (
    <m.div {...useReveal(order)} className={className}>
      {children}
    </m.div>
  )
}

/** The same for an item of a list. */
export function RevealItem({ order = 0, className, children }: RevealProps) {
  return (
    <m.li {...useReveal(order)} className={className}>
      {children}
    </m.li>
  )
}
