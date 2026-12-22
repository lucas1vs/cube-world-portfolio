/** Fração do caminho até o alvo percorrida em `dt` segundos. O resultado não depende da taxa de quadros. */
export const damping = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

export const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value))

/** Diferença entre dois ângulos pelo lado mais curto, entre -π e π. */
export function angleBetween(from: number, to: number): number {
  const turn = (to - from) % (2 * Math.PI)
  if (turn > Math.PI) return turn - 2 * Math.PI
  if (turn < -Math.PI) return turn + 2 * Math.PI
  return turn
}
