import { beforeEach, describe, expect, test } from 'vitest'
import { createPlayer, moveDirection, PLAYER, playerSpeed, stepPlayer } from './movement.ts'
import { createOrbit, ORBIT, rotateOrbit, zoomOrbit } from './orbitCamera.ts'
import { PlayerInput } from './playerInput.ts'
import { CameraGesture, STICK, stickIntent } from './touchGestures.ts'
import type { WalkableWorld } from './walkableWorld.ts'

const strength = ({ forward, right }: { forward: number; right: number }) => Math.hypot(forward, right)

describe('analógico', () => {
  const R = STICK.radius
  const D = R * Math.SQRT1_2
  test.each([
    ['frente', 0, -R, 1, 0],
    ['trás', 0, R, -1, 0],
    ['esquerda', -R, 0, 0, -1],
    ['direita', R, 0, 0, 1],
    ['frente e direita', D, -D, Math.SQRT1_2, Math.SQRT1_2],
    ['frente e esquerda', -D, -D, Math.SQRT1_2, -Math.SQRT1_2],
    ['trás e direita', D, D, -Math.SQRT1_2, Math.SQRT1_2],
    ['trás e esquerda', -D, D, -Math.SQRT1_2, -Math.SQRT1_2],
  ])('inclinado para %s', (_, x, y, forward, right) => {
    const intent = stickIntent(x, y)
    expect(intent.forward).toBeCloseTo(forward)
    expect(intent.right).toBeCloseTo(right)
  })

  test('a intensidade cresce com o deslocamento, ignora o dedo parado e nunca passa de 1', () => {
    expect(strength(stickIntent(0, 0))).toBe(0)
    expect(strength(stickIntent(R * STICK.deadZone * 0.9, 0))).toBe(0)
    const half = strength(stickIntent(R / 2, 0))
    expect(half).toBeGreaterThan(0.3)
    expect(half).toBeLessThan(0.6)
    for (const [x, y] of [[R * 4, 0], [R, R], [-R * 3, R * 3]] as const) expect(strength(stickIntent(x, y))).toBeCloseTo(1)
  })

  test('na diagonal, o personagem anda na mesma velocidade, com teclas ou analógico', () => {
    const field: WalkableWorld = { heightAt: () => 0, obstacles: [], cameraBlockers: [], confine: (x, z) => [x, z] }
    const topSpeed = (intent: { forward: number; right: number }) => {
      const player = createPlayer([0, 0], 0, field)
      for (let i = 0; i < 60; i++) stepPlayer(player, intent, 0, 1 / 30, field)
      return playerSpeed(player)
    }
    expect(topSpeed(stickIntent(0, -R))).toBeCloseTo(PLAYER.speed, 2)
    expect(topSpeed(stickIntent(R, -R))).toBeCloseTo(PLAYER.speed, 2)
    expect(topSpeed({ forward: 1, right: 1 })).toBeCloseTo(PLAYER.speed, 2)
    expect(topSpeed({ forward: 0.5, right: 0 })).toBeCloseTo(PLAYER.speed / 2, 2)
    expect(Math.hypot(...moveDirection({ forward: 1, right: 1 }, 0.7))).toBeCloseTo(1)
  })
})

describe('câmera por toque', () => {
  let input: PlayerInput
  let gesture: CameraGesture
  const orbit = () => createOrbit({ x: 0, y: 0, z: 0 }, 0)
  beforeEach(() => {
    input = new PlayerInput()
    gesture = new CameraGesture(input)
  })

  test('arrastar gira e inclina para o mesmo lado que o mouse', () => {
    gesture.press(1, 200, 300)
    gesture.move(1, 230, 320)
    const { x, y, scroll } = input.takeLook()
    expect(x).toBeGreaterThan(0)
    expect(y).toBeGreaterThan(0)
    expect(x / y).toBeCloseTo(1.5)
    expect(scroll).toBe(0)
  })

  test('por mais que se arraste, a inclinação respeita os limites da órbita', () => {
    const camera = orbit()
    for (const [to, limit] of [[9000, ORBIT.pitch.max], [-9000, ORBIT.pitch.min]] as const) {
      gesture.press(1, 0, 0)
      gesture.move(1, 0, to)
      gesture.release(1)
      const { x, y } = input.takeLook()
      rotateOrbit(camera, x, y)
      expect(camera.wanted.pitch).toBe(limit)
    }
  })

  test('a pinça aproxima na proporção dos dedos, sem girar, dentro dos limites', () => {
    const camera = orbit()
    const start = camera.wanted.zoom
    gesture.press(1, 100, 100)
    gesture.press(2, 200, 100)
    gesture.move(2, 225, 100)
    const look = input.takeLook()
    expect([look.x, look.y]).toEqual([0, 0])
    zoomOrbit(camera, look.scroll)
    expect(camera.wanted.zoom).toBeCloseTo(start / 1.25)

    gesture.move(2, 5000, 100)
    zoomOrbit(camera, input.takeLook().scroll)
    expect(camera.wanted.zoom).toBe(ORBIT.distance.min)
    gesture.move(2, 101, 100)
    zoomOrbit(camera, input.takeLook().scroll)
    expect(camera.wanted.zoom).toBe(ORBIT.distance.max)
  })

  test('ao soltar um dedo da pinça, o outro continua girando sem salto', () => {
    gesture.press(1, 100, 100)
    gesture.press(2, 200, 100)
    gesture.move(1, 60, 100)
    gesture.release(2)
    input.takeLook()
    gesture.move(1, 60, 100)
    expect(input.takeLook().x).toBe(0)
    gesture.move(1, 70, 100)
    expect(input.takeLook().x).toBeGreaterThan(0)
  })

  test('um dedo solto ou desconhecido não faz nada', () => {
    gesture.press(1, 0, 0)
    gesture.release(1)
    gesture.move(1, 50, 50)
    gesture.move(7, 50, 50)
    expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 0 })
  })
})
