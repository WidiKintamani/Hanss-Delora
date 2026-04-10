import { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export function PageTransition({ children }: Props) {
  return (
    <div className="w-full">
      {children}
    </div>
  )
}
