import { createContext, useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** The green header band at the top of the app; each screen puts its title there. */
export const BandContext = createContext<HTMLElement | null>(null)

export function Band({ children }: { children: ReactNode }) {
  const el = useContext(BandContext)
  return el ? createPortal(children, el) : null
}
