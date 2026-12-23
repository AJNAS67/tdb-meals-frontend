import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { buttonStyles, type ButtonVariant } from './buttonStyles'

interface ButtonLinkProps {
  to: string
  variant?: ButtonVariant
  children: ReactNode
}

/** A link to another page that looks like a button. */
export function ButtonLink({ to, variant = 'primary', children }: ButtonLinkProps) {
  return (
    <Link to={to} className={buttonStyles(variant)}>
      {children}
    </Link>
  )
}
