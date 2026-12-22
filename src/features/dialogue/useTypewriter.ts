import { useEffect, useState } from 'react'

const LETTERS_PER_TICK = 2
const TICK_MS = 22

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Revela o texto aos poucos. Devolve quantas letras já apareceram e como mostrar o resto de uma vez. */
export function useTypewriter(id: string, text: string) {
  const [instant] = useState(prefersReducedMotion)
  const [progress, setProgress] = useState({ id, letters: 0 })
  // Uma fala nova começa do zero já na primeira renderização, sem mostrar o fim da anterior.
  const letters = instant ? text.length : progress.id === id ? Math.min(progress.letters, text.length) : 0
  const done = letters >= text.length

  useEffect(() => {
    if (done) return
    const timer = setInterval(
      () => setProgress((last) => ({ id, letters: (last.id === id ? last.letters : 0) + LETTERS_PER_TICK })),
      TICK_MS,
    )
    return () => clearInterval(timer)
  }, [id, done])

  return { letters, done, finish: () => setProgress({ id, letters: text.length }) }
}
