import { expect, test } from 'vitest'
import { moveWithCollisions } from './collision.ts'
import type { Obstacle, WalkableWorld } from './walkableWorld.ts'

const RADIUS = 0.5
const wall = { minX: -5, maxX: 5, minZ: -2, maxZ: -1 }

const worldWith = (obstacles: readonly Obstacle[], limit = 100): WalkableWorld => ({
  heightAt: () => 0,
  obstacles,
  cameraBlockers: [],
  confine: (x, z) => {
    const distance = Math.hypot(x, z)
    return distance <= limit ? [x, z] : [(x / distance) * limit, (z / distance) * limit]
  },
})

test('caminho livre não é alterado', () => {
  expect(moveWithCollisions([0, 0], [0.2, 0.1], RADIUS, worldWith([wall]))).toEqual([0.2, 0.1])
})

test('para na parede e continua deslizando ao longo dela', () => {
  const [x, z] = moveWithCollisions([0, -0.4], [0.3, -0.8], RADIUS, worldWith([wall]))
  expect(z).toBeCloseTo(-0.5)
  expect(x).toBeCloseTo(0.3)
})

test('contorna um obstáculo redondo sem entrar nele', () => {
  const tree = { x: 0, z: -2, radius: 1 }
  let position: readonly [number, number] = [0.2, 0]
  for (let i = 0; i < 80; i++) {
    position = moveWithCollisions(position, [position[0], position[1] - 0.1], RADIUS, worldWith([tree]))
    expect(Math.hypot(position[0] - tree.x, position[1] - tree.z)).toBeGreaterThan(tree.radius + RADIUS - 0.001)
  }
  expect(position[1]).toBeLessThan(-3.5)
})

test('no canto entre duas paredes, para sem atravessar e consegue sair', () => {
  const world = worldWith([wall, { minX: 1, maxX: 2, minZ: -5, maxZ: 5 }])
  let position: readonly [number, number] = [0, 0]
  for (let i = 0; i < 40; i++) position = moveWithCollisions(position, [position[0] + 0.1, position[1] - 0.1], RADIUS, world)
  expect(position[0]).toBeCloseTo(0.5)
  expect(position[1]).toBeCloseTo(-0.5)

  const [x, z] = moveWithCollisions(position, [position[0] - 0.1, position[1] + 0.1], RADIUS, world)
  expect(x).toBeCloseTo(0.4)
  expect(z).toBeCloseTo(-0.4)
})

test('em um vão estreito demais, fica onde estava', () => {
  const world = worldWith([
    { minX: -5, maxX: -0.3, minZ: -5, maxZ: -1 },
    { minX: 0.3, maxX: 5, minZ: -5, maxZ: -1 },
  ])
  let position: readonly [number, number] = [0, 0]
  for (let i = 0; i < 40; i++) position = moveWithCollisions(position, [0, position[1] - 0.1], RADIUS, world)
  expect(position[1]).toBeGreaterThan(-1)
})

test('o limite do mundo segura o personagem e deixa andar pela borda', () => {
  const [x, z] = moveWithCollisions([9.9, 0], [10.2, 0.5], RADIUS, worldWith([], 10))
  expect(Math.hypot(x, z)).toBeCloseTo(10)
  expect(z).toBeGreaterThan(0.4)
})
