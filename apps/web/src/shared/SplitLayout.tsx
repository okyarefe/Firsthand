import type { ReactNode } from 'react'

type SplitLayoutProps = {
  /** Mint side: what is happening. On top on phones. */
  mint: ReactNode
  /** White side: what to do. */
  white: ReactNode
}

export function SplitLayout({ mint, white }: SplitLayoutProps) {
  return (
    <main className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr] md:grid-cols-2 md:grid-rows-1">
      <section className="bg-mint p-page">{mint}</section>
      <section className="bg-white p-page">{white}</section>
    </main>
  )
}
