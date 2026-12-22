import { FENCES, type Placement } from './layout.ts'
import { FENCE_LENGTH } from './models/props.ts'

/** Divide cada trecho de cerca em módulos, para acompanharem a altura do terreno. */
export function fenceModules(): Placement[] {
  return FENCES.flatMap(([[ax, az], [bx, bz]]) => {
    const count = Math.round(Math.hypot(bx - ax, bz - az) / FENCE_LENGTH)
    const turns = ax === bx ? 1 : 0
    return Array.from({ length: count }, (_, i): Placement => {
      const t = (i + 0.5) / count
      return { at: [ax + (bx - ax) * t, az + (bz - az) * t], turns }
    })
  })
}
