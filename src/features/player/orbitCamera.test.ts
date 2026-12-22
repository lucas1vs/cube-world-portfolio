import { describe, expect, test } from 'vitest'
import { clearDistance, createOrbit, ORBIT, orbitPosition, rotateOrbit, stepOrbit, viewYaw, zoomOrbit } from './orbitCamera.ts'
import type { WalkableWorld } from './walkableWorld.ts'

const openField: WalkableWorld = { heightAt: () => 0, obstacles: [], cameraBlockers: [], confine: (x, z) => [x, z] }
const origin = { x: 0, y: 0, z: 0 }

function settle(orbit: ReturnType<typeof createOrbit>, world = openField, target = origin) {
  for (let i = 0; i < 240; i++) stepOrbit(orbit, target, 1 / 60, world)
  return orbit
}

test('começa atrás e acima do personagem', () => {
  const [x, y, z] = orbitPosition(createOrbit(origin, 0))
  expect(x).toBeCloseTo(0)
  expect(y).toBeGreaterThan(ORBIT.pivotHeight)
  expect(z).toBeGreaterThan(5)
})

test('mouse para a direita olha para a direita, sem limite de voltas', () => {
  const orbit = createOrbit(origin, 0)
  rotateOrbit(orbit, Math.PI / 2 / ORBIT.radiansPerPixel, 0)
  // Olhando para +x, a câmera fica do lado -x.
  expect(orbitPosition(settle(orbit))[0]).toBeLessThan(-5)

  rotateOrbit(orbit, (20 * Math.PI) / ORBIT.radiansPerPixel, 0)
  expect(settle(orbit).yaw).toBeCloseTo(-20.5 * Math.PI, 2)
})

test('a inclinação e o zoom respeitam os limites', () => {
  const orbit = createOrbit(origin, 0)
  rotateOrbit(orbit, 0, 1e5)
  zoomOrbit(orbit, 1e5)
  settle(orbit)
  expect(orbit.pitch).toBeCloseTo(ORBIT.pitch.max)
  expect(orbit.distance).toBeCloseTo(ORBIT.distance.max, 2)

  rotateOrbit(orbit, 0, -1e5)
  zoomOrbit(orbit, -1e5)
  settle(orbit)
  expect(orbit.pitch).toBeCloseTo(ORBIT.pitch.min)
  expect(orbit.zoom).toBeCloseTo(ORBIT.distance.min, 2)
})

test('acompanha o personagem aos poucos, igual em qualquer FPS, sem girar', () => {
  const after = (fps: number) => {
    const orbit = createOrbit(origin, 0)
    for (let i = 0; i < fps / 5; i++) stepOrbit(orbit, { x: 4, y: 0, z: 0 }, 1 / fps, openField)
    return orbit
  }
  expect(after(60).pivot.x).toBeGreaterThan(2)
  expect(after(60).pivot.x).toBeLessThan(4)
  expect(after(30).pivot.x).toBeCloseTo(after(120).pivot.x, 5)
  expect(after(60).yaw).toBe(0)
})

describe('obstáculos', () => {
  const house = { minX: -3, maxX: 3, minZ: 4, maxZ: 10, bottom: 0, top: 8 }
  const village: WalkableWorld = { ...openField, cameraBlockers: [house] }

  test('para antes da parede atrás do personagem', () => {
    expect(clearDistance([0, 2, 0], [0, 0, 1], 8, village)).toBeCloseTo(4 - ORBIT.clearance)
    expect(clearDistance([0, 2, 0], [0, 0, -1], 8, village)).toBe(8)
    expect(clearDistance([0, 9, 0], [0, 0, 1], 8, village)).toBe(8)
  })

  test('encurta na hora e volta aos poucos', () => {
    const far = { ...openField, cameraBlockers: [{ ...house, minZ: 6 }] }
    const orbit = createOrbit(origin, 0)
    stepOrbit(orbit, origin, 1 / 60, far)
    expect(orbit.distance).toBeLessThan(6)

    const blocked = orbit.distance
    stepOrbit(orbit, origin, 1 / 60, openField)
    expect(orbit.distance).toBeGreaterThan(blocked)
    expect(orbit.distance).toBeLessThan(blocked + 1)
    expect(settle(orbit).distance).toBeCloseTo(ORBIT.distance.start, 2)
  })

  test('de costas para a parede, contorna o personagem em vez de mostrar só a cabeça', () => {
    const wall = { ...house, minX: -30, maxX: 30, minZ: 0.55 }
    const orbit = settle(createOrbit(origin, 0), { ...openField, cameraBlockers: [wall] })
    expect(orbit.distance).toBeGreaterThanOrEqual(ORBIT.comfort)
    expect(Math.abs(orbit.swing)).toBeGreaterThan(1)
    expect(orbitPosition(orbit)[2]).toBeLessThan(wall.minZ)

    settle(orbit)
    expect(orbit.swing).toBeCloseTo(0, 3)
    expect(orbit.distance).toBeCloseTo(ORBIT.distance.start, 2)
  })

  test('em um canto entre duas paredes, encontra o lado aberto', () => {
    const corner = [
      { ...house, minX: -30, maxX: 30, minZ: 0.55 },
      { ...house, minX: 0.55, maxX: 10, minZ: -30, maxZ: 30 },
    ]
    for (const yaw of [0, 0.8, 1.5]) {
      const orbit = settle(createOrbit(origin, yaw), { ...openField, cameraBlockers: corner })
      const [x, , z] = orbitPosition(orbit)
      expect(orbit.distance).toBeGreaterThanOrEqual(ORBIT.comfort)
      expect(x).toBeLessThan(0.55)
      expect(z).toBeLessThan(0.55)
    }
  })

  test('girar contra a parede para na borda, sem jogar a câmera para o outro lado', () => {
    const world = { ...openField, cameraBlockers: [{ ...house, minX: -30, maxX: 30, minZ: 0.55 }] }
    const orbit = settle(createOrbit(origin, 1.7), world)
    let previous = viewYaw(orbit)
    for (let i = 0; i < 240; i++) {
      rotateOrbit(orbit, 12, 0)
      stepOrbit(orbit, origin, 1 / 60, world)
      expect(Math.abs(viewYaw(orbit) - previous)).toBeLessThan(0.12)
      expect(orbit.distance).toBeGreaterThan(3)
      previous = viewYaw(orbit)
    }
  })

  test('andar de costas até a parede não aproxima demais nem dá trancos', () => {
    const world = { ...openField, cameraBlockers: [{ ...house, minX: -30, maxX: 30 }] }
    const orbit = createOrbit({ x: 0, y: 0, z: -8 }, 0)
    let previous = orbitPosition(orbit)
    for (let i = 0; i < 180; i++) {
      stepOrbit(orbit, { x: 0, y: 0, z: Math.min(3.45, -8 + i * 0.11) }, 1 / 60, world)
      const now = orbitPosition(orbit)
      expect(orbit.distance).toBeGreaterThan(3)
      expect(Math.hypot(...now.map((value, axis) => value - (previous[axis] ?? 0)))).toBeLessThan(1)
      previous = now
    }
    expect(orbit.distance).toBeGreaterThanOrEqual(ORBIT.comfort)
  })

  test('o ponto observado não corta a quina que o personagem contorna', () => {
    const orbit = createOrbit({ x: -4, y: 0, z: 3.4 }, 0)
    const world = { ...openField, cameraBlockers: [house] }
    for (let i = 0; i < 60; i++) {
      stepOrbit(orbit, { x: -3.6, y: 0, z: 3.4 + i * 0.1 }, 1 / 60, world)
      const { x, z } = orbit.pivot
      expect(x > house.minX - ORBIT.clearance && z > house.minZ - ORBIT.clearance).toBe(false)
    }
  })

  test('olhando para cima, não entra no chão', () => {
    const orbit = createOrbit(origin, 0)
    rotateOrbit(orbit, 0, -1e5)
    zoomOrbit(orbit, 1e5)
    settle(orbit)
    expect(orbitPosition(orbit)[1]).toBeGreaterThan(ORBIT.clearance / 2)
  })
})
