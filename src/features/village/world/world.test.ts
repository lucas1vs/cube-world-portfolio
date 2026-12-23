import { Mesh, MeshBasicMaterial, PerspectiveCamera, Raycaster, Vector3, type BufferGeometry } from 'three'
import { describe, expect, test } from 'vitest'
import { projects } from '../../../content/projects.ts'
import { buildTerrain } from './buildTerrain.ts'
import { CAMERA, cameraPose, frameEntrance, signCoverage } from './camera.ts'
import { distanceToRoad, distanceToWalkway, GROUND_BLOCK, groundHeight } from './ground.ts'
import { BUILDINGS, GATE, PATHS, ROAD, SPAWN, TREES, WORLD, type BuildingId, type Point } from './layout.ts'
import { buildBank } from './models/bank.ts'
import { buildClinic } from './models/clinic.ts'
import { buildGymSite } from './models/gymSite.ts'
import { buildGate } from './models/props.ts'
import { forestTrees } from './vegetation.ts'

test('cada projeto do portfólio tem a sua construção', () => {
  expect(BUILDINGS.map(({ projectId }) => projectId).sort()).toEqual(projects.map(({ id }) => id).sort())
})

test('cada construção fica em chão plano, fora da estrada e com um caminho que chega até ela', () => {
  for (const { at, halfSize } of BUILDINGS) {
    const base = groundHeight(...at)
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const [x, z] = [at[0] + dx * halfSize[0], at[1] + dz * halfSize[1]]
      expect(groundHeight(x, z)).toBe(base)
      expect(distanceToRoad(x, z)).toBeGreaterThan(1)
    }
    const arrives = PATHS.some(
      ([, end]) => Math.abs(end[0] - at[0]) < halfSize[0] && Math.abs(end[1] - (at[1] + halfSize[1])) < 2,
    )
    expect(arrives).toBe(true)
  }
})

test('a estrada atravessa o mapa sem degrau maior que um bloco', () => {
  expect(ROAD[0]?.[1]).toBe(WORLD.maxZ)
  expect(ROAD.at(-1)?.[1]).toBe(WORLD.minZ)

  // Procura o centro da estrada em cada fileira do mapa.
  let previous: number | undefined
  for (let z = WORLD.maxZ - 1; z > WORLD.minZ + 1; z -= GROUND_BLOCK) {
    let center = 0
    for (let x = -30; x <= 30; x += GROUND_BLOCK) if (distanceToRoad(x, z) < distanceToRoad(center, z)) center = x
    const height = groundHeight(center, z)
    if (previous !== undefined) expect(Math.abs(height - previous)).toBeLessThanOrEqual(GROUND_BLOCK)
    previous = height
  }
})

test('nenhuma árvore nasce em cima de estrada, praça ou caminho', () => {
  const trees = [...Object.values(TREES).flat(), ...Object.values(forestTrees()).flat()]
  expect(trees.length).toBeGreaterThan(50)
  for (const { at } of trees) expect(distanceToWalkway(...at)).toBeGreaterThan(0.5)
})

test('todo triângulo do terreno é visível pelo lado de fora', () => {
  const [a, b, c, n] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()]
  let hidden = 0
  for (const geometry of buildTerrain()) {
    const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')]
    const index = geometry.index?.array ?? []
    expect(index.length).toBeGreaterThan(0)
    for (let i = 0; i < index.length; i += 3) {
      a.fromBufferAttribute(position, index[i] ?? 0)
      b.fromBufferAttribute(position, index[i + 1] ?? 0).sub(a)
      c.fromBufferAttribute(position, index[i + 2] ?? 0).sub(a)
      if (b.cross(c).dot(n.fromBufferAttribute(normal, index[i] ?? 0)) <= 0) hidden++
    }
  }
  expect(hidden).toBe(0)
})

test('o chão é dividido em áreas pequenas, para a GPU pular as que estão fora da vista', () => {
  const areas = buildTerrain()
  expect(areas.length).toBeGreaterThan(8)
  const mapRadius = Math.hypot(WORLD.maxX - WORLD.minX, WORLD.maxZ - WORLD.minZ) / 2
  for (const { boundingSphere } of areas) expect(boundingSphere?.radius).toBeLessThan(mapRadius / 2)
})

test('a câmera fica atrás e acima do ponto de entrada, inclinada para baixo', () => {
  const ground = groundHeight(...SPAWN.at)
  const { position, lookAt } = cameraPose([SPAWN.at[0], ground, SPAWN.at[1]], SPAWN.heading)

  expect(position[2]).toBeGreaterThan(SPAWN.at[1])
  expect(position[1]).toBeGreaterThan(ground + 2)
  expect(lookAt[1]).toBeLessThan(position[1])
  expect(lookAt[2]).toBeLessThan(SPAWN.at[1])
})

test('a câmera acompanha a direção do alvo', () => {
  const { position, lookAt } = cameraPose([10, 0, 5], Math.PI / 2)

  expect(position[0]).toBeGreaterThan(10)
  expect(lookAt[0]).toBeLessThan(10)
  expect(position[2]).toBeCloseTo(5)
})

/** Posições dos vértices de um modelo já colocado no mundo. */
function worldVertices(geometry: BufferGeometry, at: Point): Vector3[] {
  const position = geometry.getAttribute('position')
  const base = new Vector3(at[0], groundHeight(...at), at[1])
  return Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i).add(base))
}

const entrance = cameraPose([SPAWN.at[0], groundHeight(...SPAWN.at), SPAWN.at[1]], SPAWN.heading)

const MODELS: Record<BuildingId, () => BufferGeometry> = { clinic: buildClinic, bank: buildBank, gym: buildGymSite }

test.each(BUILDINGS)('da entrada, o portal não encobre nenhuma parte de: $id', ({ id, at }) => {
  const eye = new Vector3(...entrance.position)
  const gate = new Mesh(buildGate(), new MeshBasicMaterial())
  gate.position.set(GATE[0], groundHeight(...GATE), GATE[1])
  gate.updateMatrixWorld()

  // Todos os vértices entram. Os que caem no mesmo ponto da tela dividem um único raio.
  const directions = new Map<string, Vector3>()
  for (const vertex of worldVertices(MODELS[id](), at)) {
    const direction = vertex.sub(eye)
    const [x, y] = [direction.x / -direction.z, direction.y / -direction.z]
    directions.set(`${Math.round(x * 400)},${Math.round(y * 400)}`, direction.normalize())
  }
  expect(directions.size).toBeGreaterThan(500)

  const hidden = [...directions.values()].filter((ray) => new Raycaster(eye, ray).intersectObject(gate).length > 0)
  expect(hidden).toHaveLength(0)
})

/** Tamanhos do canvas em celulares, tablets, notebooks e monitores. */
const CANVAS_SIZES = [
  [320, 272],
  [390, 272],
  [768, 346],
  [1023, 432],
  [1024, 716],
  [1280, 668],
  [1366, 716],
  [1440, 848],
  [1920, 960],
  [2560, 960],
] as const

/** Abaixo de 1024 px, a placa fica sob a cena e sobe 2,5rem sobre ela (`VillageBackdrop.module.css`). */
const SIGN_OVERLAP_BELOW = 40

/** Confere se todos os vértices caem na área livre: dentro do canvas e fora da placa de apresentação. */
function expectInClearView(vertices: readonly Vector3[], width: number, height: number) {
  const { fov, shiftX } = frameEntrance(width, height)
  const camera = new PerspectiveCamera(fov, width / height, CAMERA.near, CAMERA.far)
  camera.position.set(...entrance.position)
  camera.lookAt(...entrance.lookAt)
  camera.setViewOffset(width, height, -shiftX, 0, width, height)
  camera.updateMatrixWorld()

  const covered = signCoverage(width)
  const screen = vertices.map((vertex) => vertex.clone().project(camera))
  const xs = screen.map(({ x }) => ((x + 1) / 2) * width)
  const ys = screen.map(({ y }) => ((1 - y) / 2) * height)
  expect(vertices.length).toBeGreaterThan(0)
  expect(Math.min(...xs)).toBeGreaterThan(covered)
  expect(Math.max(...xs)).toBeLessThan(width)
  expect(Math.min(...ys)).toBeGreaterThan(0)
  expect(Math.max(...ys)).toBeLessThan(covered > 0 ? height : height - SIGN_OVERLAP_BELOW)
}

describe.each([
  ['o portal', () => worldVertices(buildGate(), GATE)],
  ...BUILDINGS.map(({ id, at }) => [`a construção ${id}`, () => worldVertices(MODELS[id](), at)] as const),
] as const)('%s aparece por inteiro, sem ficar atrás da placa', (_, vertices) => {
  test.each(CANVAS_SIZES)('em %i x %i', (width, height) => {
    expectInClearView(vertices(), width, height)
  })
})
