import { clearingReach, distanceToRoad, distanceToWalkway } from './ground.ts'
import { BUILDINGS, FLOWER_BEDS, SPAWN, TREES, WORLD, type Placement, type Point } from './layout.ts'
import { hash, patches } from './noise.ts'

const FOREST_SPACING = 6.5
const FOREST_START = 1.12
const FOREST_END = 2.15
/** Área livre em volta da chegada, para nenhuma copa ficar na frente da câmera. */
const SPAWN_CLEARANCE = 21

export type TreeKind = keyof typeof TREES
type ForestTree = Exclude<TreeKind, 'blossom'>

/** Distância até o terreno plano da construção mais próxima. */
function distanceToBuilding(x: number, z: number) {
  return Math.min(
    ...BUILDINGS.map(({ at, halfSize }) =>
      Math.max(Math.abs(x - at[0]) - halfSize[0], Math.abs(z - at[1]) - halfSize[1]),
    ),
  )
}

const isFree = (x: number, z: number, margin: number) =>
  distanceToWalkway(x, z) > margin && distanceToBuilding(x, z) > margin

/** Mata das colinas em volta da vila: pinheiros e folhosas em grupos, sem invadir a estrada. */
export function forestTrees(): Record<ForestTree, Placement[]> {
  const trees: Record<ForestTree, Placement[]> = { oak: [], lime: [], pine: [] }
  for (let x = WORLD.minX + 4; x < WORLD.maxX - 4; x += FOREST_SPACING)
    for (let z = WORLD.minZ + 4; z < WORLD.maxZ - 4; z += FOREST_SPACING) {
      const at: Point = [x + (hash(x, z) - 0.5) * 4.5, z + (hash(z, x) - 0.5) * 4.5]
      const reach = clearingReach(...at)
      if (reach < FOREST_START || reach > FOREST_END || distanceToRoad(...at) < 7) continue
      if (Math.hypot(at[0] - SPAWN.at[0], at[1] - SPAWN.at[1]) < SPAWN_CLEARANCE) continue
      const grove = patches(at[0], at[1], 16)
      const kind: ForestTree = grove > 0.5 ? 'pine' : grove > 0.3 ? 'oak' : 'lime'
      trees[kind].push({ at, turns: Math.floor(hash(x, z, 2) * 4), scale: 0.95 + hash(x, z, 3) * 0.55 })
    }
  return trees
}

/** Flores de cada canteiro, mais juntas no centro. */
export function bedFlowers(): Record<(typeof FLOWER_BEDS)[number]['petal'], Placement[]> {
  const flowers = { pink: [], yellow: [], white: [], violet: [] } as ReturnType<typeof bedFlowers>
  FLOWER_BEDS.forEach(({ at, radius, petal }, bed) => {
    for (let i = 0; i < radius * 9; i++) {
      const angle = i * 2.4
      const distance = radius * Math.sqrt((i + 0.5) / (radius * 9))
      const [x, z] = [at[0] + Math.cos(angle) * distance, at[1] + Math.sin(angle) * distance]
      if (isFree(x, z, 0.3)) flowers[petal].push({ at: [x, z], scale: 0.75 + hash(bed, i) * 0.4 })
    }
  })
  return flowers
}

/** Capim em moitas pela clareira, mais denso onde o gramado é mais escuro. */
export function grassTufts(): Placement[] {
  const tufts: Placement[] = []
  const step = 1.15
  for (let x = -30; x < 30; x += step)
    for (let z = -42; z < 34; z += step) {
      const at: Point = [x + hash(x, z) * step, z + hash(z, x) * step]
      if (patches(at[0], at[1], 5) + hash(x, z, 5) * 0.5 < 0.98 || !isFree(at[0], at[1], 0.5)) continue
      tufts.push({ at, turns: Math.floor(hash(x, z, 7) * 4), scale: 0.7 + hash(x, z, 9) * 0.6 })
    }
  return tufts
}
