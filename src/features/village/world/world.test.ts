import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { projects } from '../../../content/projects.ts'
import { buildTerrain } from './buildTerrain.ts'
import { CAMERA, cameraPose, villageFov } from './camera.ts'
import { distanceToRoad, distanceToWalkway, GROUND_BLOCK, groundHeight } from './ground.ts'
import { BUILDINGS, GATE, PATHS, ROAD, SPAWN, TREES, WORLD } from './layout.ts'
import { buildClinic } from './models/clinic.ts'
import { buildGym } from './models/gym.ts'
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
  const geometry = buildTerrain()
  const [position, normal] = [geometry.getAttribute('position'), geometry.getAttribute('normal')]
  const index = geometry.index?.array ?? []
  const [a, b, c, n] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()]
  let hidden = 0
  for (let i = 0; i < index.length; i += 3) {
    a.fromBufferAttribute(position, index[i] ?? 0)
    b.fromBufferAttribute(position, index[i + 1] ?? 0).sub(a)
    c.fromBufferAttribute(position, index[i + 2] ?? 0).sub(a)
    if (b.cross(c).dot(n.fromBufferAttribute(normal, index[i] ?? 0)) <= 0) hidden++
  }
  expect(index.length).toBeGreaterThan(0)
  expect(hidden).toBe(0)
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

test('da entrada, o portal não encobre a clínica nem a academia, e as duas cabem na largura', () => {
  const ground = groundHeight(...SPAWN.at)
  const eye = new Vector3(...cameraPose([SPAWN.at[0], ground, SPAWN.at[1]], SPAWN.heading).position)
  const gate = new Mesh(buildGate(), new MeshBasicMaterial())
  gate.position.set(GATE[0], groundHeight(...GATE), GATE[1])
  gate.updateMatrixWorld()

  for (const [id, build] of [['clinic', buildClinic], ['gym', buildGym]] as const) {
    const site = BUILDINGS.find((building) => building.id === id)
    if (!site) throw new Error(`Construção ${id} não encontrada.`)
    const base = new Vector3(site.at[0], groundHeight(...site.at), site.at[1])
    const position = build().getAttribute('position')
    // Uma amostra dos vértices basta para cobrir o contorno e custa pouco.
    for (let i = 0; i < position.count; i += 25) {
      const direction = new Vector3().fromBufferAttribute(position, i).add(base).sub(eye)
      expect(Math.abs(direction.x / direction.z)).toBeLessThan(CAMERA.villageHalfWidth)
      if (position.getY(i) > 12) continue // A ponta da torre passa por trás da placa do portal.
      expect(new Raycaster(eye, direction.normalize()).intersectObject(gate)).toHaveLength(0)
    }
  }
})

test('a abertura da câmera só aumenta quando a tela é estreita para a vila', () => {
  expect(villageFov(600, 800)).toBe(CAMERA.fov)
  expect(villageFov(800, 350)).toBeGreaterThan(CAMERA.fov)
})
