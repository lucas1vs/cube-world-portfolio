import type { Box, Obstacle, Volume, WalkableWorld } from '../../player/walkableWorld.ts'
import { BUILDING_SUNKEN, BUILDING_VOXEL, FOOTPRINTS } from './footprints.ts'
import { clearingReach, groundHeight } from './ground.ts'
import {
  BARRELS,
  BENCHES,
  BUILDINGS,
  BUSHES,
  CLEARING,
  CRATES,
  FENCES,
  FLAGS,
  FOUNTAIN,
  GATE,
  LAMPS,
  LEDGER_DESK,
  MASON_WALL,
  PLANK_PILES,
  ROCKS,
  SIGNPOST,
  SITE_FENCES,
  SITE_GATE,
  STONE_PILES,
  TREES,
  WORKBENCH,
  type BuildingSite,
  type Placement,
} from './layout.ts'
import { forestTrees, type TreeKind } from './vegetation.ts'

/** Borda da área explorável, na escala de `clearingReach`: o começo da subida das colinas. */
export const EXPLORABLE_REACH = 1.2

/** Altura livre que o personagem precisa: o que está acima disso não o bloqueia. */
const BODY_HEIGHT = 2.2

/** Medidas de cada modelo sem escala. Um novo objeto só precisa entrar aqui e na lista abaixo. */
const TREE_RADIUS: Record<TreeKind, number> = { oak: 0.95, lime: 0.95, blossom: 0.95, pine: 2.3 }
const BUSH_RADIUS = 1.3
const ROCK_RADIUS = 0.85
const BARREL_RADIUS = 0.55
const FOUNTAIN_RADIUS = 2.7
const FLAGPOLE_RADIUS = 0.4
const FENCE_HALF_THICKNESS = 0.22

type LocalBox = Box
const centered = (halfX: number, halfZ: number): LocalBox => ({ minX: -halfX, maxX: halfX, minZ: -halfZ, maxZ: halfZ })

const BENCH = centered(1.15, 0.45)
const DESK = centered(1.05, 0.45)
const CRATE = centered(0.56, 0.56)
const SIGN = centered(1.4, 0.35)
const CLOSED_GATE = centered(2.1, 0.3)
const BENCHTOP = centered(1.125, 0.5)
const PLANKS = centered(1.125, 0.375)
const STONES = centered(0.56, 0.56)
const UNFINISHED_WALL = centered(0.56, 0.75)
const LAMP_POST: LocalBox = { minX: -0.7, maxX: -0.05, minZ: -0.32, maxZ: 0.32 }
const GATE_PILLARS: readonly LocalBox[] = [
  { minX: -8.85, maxX: -7.45, minZ: -0.85, maxZ: 0.85 },
  { minX: 7.45, maxX: 8.85, minZ: -0.85, maxZ: 0.85 },
]
const GATE_HEIGHT = 10

const circles = (radius: number, placements: readonly Placement[]): Obstacle[] =>
  placements.map(({ at: [x, z], scale = 1 }) => ({ x, z, radius: radius * scale }))

/** Coloca no mundo uma caixa do modelo. Os quartos de volta mantêm a caixa alinhada. */
function placeBox({ minX, maxX, minZ, maxZ }: LocalBox, { at: [x, z], turns = 0, scale = 1 }: Placement): Box {
  let [left, right, back, front] = [minX, maxX, minZ, maxZ]
  for (let turn = 0; turn < turns % 4; turn++) [left, right, back, front] = [back, front, -right, -left]
  return { minX: x + left * scale, maxX: x + right * scale, minZ: z + back * scale, maxZ: z + front * scale }
}

const boxes = (box: LocalBox, placements: readonly Placement[]) => placements.map((placement) => placeBox(box, placement))

function buildingVolumes({ id, at }: BuildingSite) {
  const { grid, structure, fittings, floors } = FOOTPRINTS[id]
  const base = groundHeight(...at)
  const area = ([x, z, w, d]: readonly [number, number, number, number]): Box => ({
    minX: at[0] + (x - grid[0] / 2) * BUILDING_VOXEL,
    maxX: at[0] + (x + w - grid[0] / 2) * BUILDING_VOXEL,
    minZ: at[1] + (z - grid[1] / 2) * BUILDING_VOXEL,
    maxZ: at[1] + (z + d - grid[1] / 2) * BUILDING_VOXEL,
  })
  const height = (layer: number) => base + (layer - BUILDING_SUNKEN) * BUILDING_VOXEL
  return {
    base,
    volumes: structure.map(({ area: footprint, from, to }): Volume => ({
      ...area(footprint),
      bottom: height(from),
      top: height(to),
    })),
    fittings: fittings.map(area),
    floors: floors.map(({ area: footprint, height: layers }) => ({ ...area(footprint), height: height(layers) })),
  }
}

const buildings = BUILDINGS.map(buildingVolumes)
const floors = buildings.flatMap((building) => building.floors)

const gateBase = groundHeight(...GATE)
const gatePillars = GATE_PILLARS.map((pillar) => placeBox(pillar, { at: GATE }))

/** Nada fora da área explorável pode ser tocado, então fica fora da lista. */
const isReachable = (obstacle: Obstacle) => !('radius' in obstacle) || clearingReach(obstacle.x, obstacle.z) < EXPLORABLE_REACH + 0.15

const forest = forestTrees()

const obstacles: readonly Obstacle[] = [
  ...buildings.flatMap(({ base, volumes, fittings }) => [
    ...volumes.filter(({ bottom }) => bottom < base + BODY_HEIGHT),
    ...fittings,
  ]),
  ...gatePillars,
  ...[...FENCES, ...SITE_FENCES].map(([[ax, az], [bx, bz]]) => ({
    minX: Math.min(ax, bx) - FENCE_HALF_THICKNESS,
    maxX: Math.max(ax, bx) + FENCE_HALF_THICKNESS,
    minZ: Math.min(az, bz) - FENCE_HALF_THICKNESS,
    maxZ: Math.max(az, bz) + FENCE_HALF_THICKNESS,
  })),
  ...(['oak', 'lime', 'blossom', 'pine'] as const).flatMap((kind) => circles(TREE_RADIUS[kind], TREES[kind])),
  ...(['oak', 'lime', 'pine'] as const).flatMap((kind) => circles(TREE_RADIUS[kind], forest[kind])),
  ...circles(BUSH_RADIUS, BUSHES),
  ...circles(ROCK_RADIUS, ROCKS),
  ...circles(BARREL_RADIUS, BARRELS),
  ...circles(FLAGPOLE_RADIUS, FLAGS),
  ...circles(FOUNTAIN_RADIUS, [FOUNTAIN]),
  ...boxes(CRATE, CRATES),
  ...boxes(BENCH, BENCHES),
  ...boxes(DESK, [LEDGER_DESK]),
  ...boxes(LAMP_POST, LAMPS),
  ...boxes(SIGN, [SIGNPOST]),
  ...boxes(CLOSED_GATE, [SITE_GATE]),
  ...boxes(BENCHTOP, [WORKBENCH]),
  ...boxes(PLANKS, PLANK_PILES),
  ...boxes(STONES, STONE_PILES),
  ...boxes(UNFINISHED_WALL, [MASON_WALL]),
].filter(isReachable)

/** A vila como o personagem e a câmera a percebem. */
export const villageWorld: WalkableWorld = {
  heightAt(x, z) {
    let height = groundHeight(x, z)
    for (const floor of floors)
      if (x >= floor.minX && x <= floor.maxX && z >= floor.minZ && z <= floor.maxZ) height = Math.max(height, floor.height)
    return height
  },
  obstacles,
  cameraBlockers: [
    ...buildings.flatMap(({ volumes }) => volumes),
    ...gatePillars.map((pillar) => ({ ...pillar, bottom: gateBase, top: gateBase + GATE_HEIGHT })),
  ],
  confine(x, z) {
    const reach = clearingReach(x, z)
    if (reach <= EXPLORABLE_REACH) return [x, z]
    const scale = EXPLORABLE_REACH / reach
    return [CLEARING.at[0] + (x - CLEARING.at[0]) * scale, CLEARING.at[1] + (z - CLEARING.at[1]) * scale]
  },
}
