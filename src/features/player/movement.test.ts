import { describe, expect, test } from 'vitest'
import { angleBetween } from './math.ts'
import { createPlayer, moveDirection, PLAYER, playerSpeed, stepPlayer, supportHeight } from './movement.ts'
import type { WalkableWorld } from './walkableWorld.ts'

const openField: WalkableWorld = {
  heightAt: () => 0,
  obstacles: [],
  cameraBlockers: [],
  confine: (x, z) => [x, z],
}
const FORWARD = { forward: 1, right: 0 }
const STILL = { forward: 0, right: 0 }

function walk(seconds: number, fps: number, { intent = FORWARD, yaw = 0, world = openField } = {}) {
  const player = createPlayer([0, 0], 0, world)
  for (let i = 0; i < Math.round(seconds * fps); i++) stepPlayer(player, intent, yaw, 1 / fps, world)
  return player
}

describe('direção do movimento', () => {
  test.each([
    ['avançar', { forward: 1, right: 0 }, [0, -1]],
    ['recuar', { forward: -1, right: 0 }, [0, 1]],
    ['esquerda', { forward: 0, right: -1 }, [-1, 0]],
    ['direita', { forward: 0, right: 1 }, [1, 0]],
  ] as const)('%s segue a câmera voltada para -z', (_, intent, [x, z]) => {
    const [dx, dz] = moveDirection(intent, 0)
    expect(dx).toBeCloseTo(x)
    expect(dz).toBeCloseTo(z)
  })

  test('acompanha a câmera quando ela gira um quarto de volta para a esquerda', () => {
    const [forwardX, forwardZ] = moveDirection({ forward: 1, right: 0 }, Math.PI / 2)
    expect(forwardX).toBeCloseTo(-1)
    expect(forwardZ).toBeCloseTo(0)

    const [rightX, rightZ] = moveDirection({ forward: 0, right: 1 }, Math.PI / 2)
    expect(rightX).toBeCloseTo(0)
    expect(rightZ).toBeCloseTo(-1)
  })

  test('a diagonal não é mais rápida, e sem teclas não há direção', () => {
    for (const yaw of [0, 0.7, 2.5, -1.9])
      expect(Math.hypot(...moveDirection({ forward: 1, right: -1 }, yaw))).toBeCloseTo(1)
    expect(moveDirection(STILL, 1)).toEqual([0, 0])
  })
})

describe('passo do personagem', () => {
  test('percorre a mesma distância a 15, 60 e 144 FPS', () => {
    const reference = walk(2, 60)
    expect(-reference.z).toBeGreaterThan(PLAYER.speed * 1.8)
    for (const fps of [15, 30, 144]) {
      const player = walk(2, fps)
      expect(player.z).toBeCloseTo(reference.z, 5)
      expect(player.heading).toBeCloseTo(reference.heading, 5)
    }
  })

  test('acelera aos poucos e para ao soltar as teclas', () => {
    const player = createPlayer([0, 0], 0, openField)
    stepPlayer(player, FORWARD, 0, 1 / 60, openField)
    expect(playerSpeed(player)).toBeLessThan(PLAYER.speed * 0.3)

    for (let i = 0; i < 60; i++) stepPlayer(player, FORWARD, 0, 1 / 60, openField)
    expect(playerSpeed(player)).toBeCloseTo(PLAYER.speed, 2)

    const released = player.z
    for (let i = 0; i < 60; i++) stepPlayer(player, STILL, 0, 1 / 60, openField)
    expect(playerSpeed(player)).toBeLessThan(0.001)
    expect(released - player.z).toBeLessThan(1)
  })

  test('uma pausa longa não vira um salto', () => {
    const player = createPlayer([0, 0], 0, openField)
    stepPlayer(player, FORWARD, 0, 30, openField)
    expect(-player.z).toBeLessThan(2)
  })

  test('gira aos poucos para o lado do deslocamento, pelo caminho mais curto', () => {
    const player = createPlayer([0, 0], 3, openField)
    // Recuar com a câmera em 0 aponta para π; vindo de 3, falta bem pouco.
    stepPlayer(player, { forward: -1, right: 0 }, 0, 1 / 60, openField)
    expect(player.heading).toBeGreaterThan(3)
    expect(player.heading).toBeLessThan(Math.PI)

    const turned = walk(1, 60, { intent: { forward: 0, right: 1 } })
    expect(angleBetween(turned.heading, -Math.PI / 2)).toBeCloseTo(0, 3)
  })

  test('parado, não gira junto com a câmera', () => {
    expect(walk(1, 60, { intent: STILL, yaw: 2 }).heading).toBe(0)
  })
})

describe('altura', () => {
  const step: WalkableWorld = { ...openField, heightAt: (_, z) => (z < -3 ? 0.5 : 0) }

  test('apoia no ponto mais alto sob os pés', () => {
    expect(supportHeight(0, -3 + PLAYER.footing / 2, step)).toBe(0.5)
    expect(supportHeight(0, -2, step)).toBe(0)
  })

  test('sobe o degrau sem salto e termina apoiado', () => {
    const player = createPlayer([0, 0], 0, step)
    let highestRise = 0
    for (let i = 0; i < 90; i++) {
      const before = player.y
      stepPlayer(player, FORWARD, 0, 1 / 60, step)
      expect(player.y).toBeGreaterThanOrEqual(before)
      highestRise = Math.max(highestRise, player.y - before)
    }
    expect(player.y).toBeCloseTo(0.5, 3)
    expect(highestRise).toBeLessThan(0.15)
  })
})
