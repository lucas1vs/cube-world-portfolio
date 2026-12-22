import type { Obstacle, WalkableWorld } from './walkableWorld.ts'

type Point = readonly [x: number, z: number]

/** Sair de um obstáculo pode encostar em outro, então a correção é repetida até sobrar espaço. */
const PASSES = 6
const TOLERANCE = 1e-4

/** Menor deslocamento que tira um círculo de dentro do obstáculo, ou `undefined` se não se tocam. */
function pushOut(x: number, z: number, radius: number, obstacle: Obstacle): Point | undefined {
  if ('radius' in obstacle) {
    const [dx, dz] = [x - obstacle.x, z - obstacle.z]
    const reach = radius + obstacle.radius
    const distance = Math.hypot(dx, dz)
    if (distance >= reach - TOLERANCE) return undefined
    if (distance === 0) return [reach, 0]
    return [(dx / distance) * (reach - distance), (dz / distance) * (reach - distance)]
  }

  const { minX, maxX, minZ, maxZ } = obstacle
  const dx = x - Math.min(maxX, Math.max(minX, x))
  const dz = z - Math.min(maxZ, Math.max(minZ, z))
  const distance = Math.hypot(dx, dz)
  if (distance >= radius - TOLERANCE) return undefined
  if (distance > 0) return [(dx / distance) * (radius - distance), (dz / distance) * (radius - distance)]

  // O centro está dentro da caixa: sai pela face mais próxima.
  const [left, right, back, front] = [x - minX, maxX - x, z - minZ, maxZ - z]
  const nearest = Math.min(left, right, back, front)
  if (nearest === left) return [-left - radius, 0]
  if (nearest === right) return [right + radius, 0]
  if (nearest === back) return [0, -back - radius]
  return [0, front + radius]
}

/**
 * Leva um círculo de `from` até `to` respeitando obstáculos e limites.
 * Corrigir só o que entrou no obstáculo faz o personagem deslizar pela superfície em vez de parar.
 */
export function moveWithCollisions(from: Point, to: Point, radius: number, world: WalkableWorld): Point {
  let [x, z] = to
  for (let pass = 0; pass < PASSES; pass++) {
    const [insideX, insideZ] = world.confine(x, z)
    let touched = Math.hypot(insideX - x, insideZ - z) > TOLERANCE
    x = insideX
    z = insideZ
    for (const obstacle of world.obstacles) {
      const push = pushOut(x, z, radius, obstacle)
      if (!push) continue
      x += push[0]
      z += push[1]
      touched = true
    }
    if (!touched) return [x, z]
  }
  // Vão estreito demais: fica onde estava, que é um lugar livre de onde dá para sair.
  return from
}
