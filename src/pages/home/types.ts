import type { ReactNode } from "react"

/** The sign-in and theme controls are owned by the page, so each design only decides where to place them. */
export interface HomeSlots {
  auth: ReactNode
  theme: ReactNode
}
