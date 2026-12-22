import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { PlayerInput } from './playerInput.ts'

let input: PlayerInput
let stop: () => void

beforeEach(() => {
  input = new PlayerInput()
  stop = input.listen()
})
afterEach(() => {
  stop()
  vi.restoreAllMocks()
})

const key = (type: 'keydown' | 'keyup', code: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent(type, { code, cancelable: true, ...init })
  window.dispatchEvent(event)
  return event
}
const moveMouse = (movementX: number, movementY: number) =>
  window.dispatchEvent(Object.assign(new Event('mousemove'), { movementX, movementY }))

test('combina teclas, anula as opostas e para quando são soltas', () => {
  key('keydown', 'KeyW')
  key('keydown', 'KeyD')
  expect(input.intent).toEqual({ forward: 1, right: 1 })

  key('keydown', 'KeyA')
  expect(input.intent).toEqual({ forward: 1, right: 0 })

  for (const code of ['KeyW', 'KeyA', 'KeyD']) key('keyup', code)
  expect(input.intent).toEqual({ forward: 0, right: 0 })
})

test('a mesma direção em duas teclas não soma', () => {
  key('keydown', 'KeyW')
  key('keydown', 'ArrowUp')
  expect(input.intent.forward).toBe(1)
  key('keyup', 'KeyW')
  expect(input.intent.forward).toBe(1)
})

test('só segura o comportamento da página nas teclas de movimento', () => {
  expect(key('keydown', 'ArrowDown').defaultPrevented).toBe(true)
  expect(key('keydown', 'Tab').defaultPrevented).toBe(false)
})

test('atalhos do navegador soltam as teclas em vez de mover', () => {
  key('keydown', 'KeyW')
  expect(key('keydown', 'KeyS', { ctrlKey: true }).defaultPrevented).toBe(false)
  expect(input.intent).toEqual({ forward: 0, right: 0 })
})

test('acumula o mouse e a rolagem até a próxima leitura e descarta saltos impossíveis', () => {
  moveMouse(10, -4)
  moveMouse(5, 1)
  moveMouse(5000, 0)
  const wheel = new WheelEvent('wheel', { deltaY: 120, cancelable: true })
  window.dispatchEvent(wheel)

  expect(wheel.defaultPrevented).toBe(true)
  expect(input.takeLook()).toEqual({ x: 15, y: -3, scroll: 120 })
  expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 0 })
})

test('ao encerrar, solta as teclas e não ouve mais nada', () => {
  key('keydown', 'KeyW')
  moveMouse(10, 0)
  stop()
  expect(input.intent).toEqual({ forward: 0, right: 0 })

  key('keydown', 'KeyW')
  moveMouse(10, 0)
  expect(input.intent).toEqual({ forward: 0, right: 0 })
  expect(input.takeLook().x).toBe(0)
})

test('o analógico entra na mesma intenção das teclas e se solta com elas ao encerrar', () => {
  input.tilt({ forward: 0.5, right: -0.25 })
  expect(input.intent).toEqual({ forward: 0.5, right: -0.25 })
  key('keydown', 'KeyD')
  expect(input.intent).toEqual({ forward: 0.5, right: 0.75 })
  stop()
  expect(input.intent).toEqual({ forward: 0, right: 0 })
})

test('sem o mouse capturado, o movimento dele não gira a câmera, mas as teclas e a rolagem valem', () => {
  stop()
  stop = input.listen({ mouse: false })
  moveMouse(10, 5)
  window.dispatchEvent(new WheelEvent('wheel', { deltaY: 40, cancelable: true }))
  key('keydown', 'KeyW')
  expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 40 })
  expect(input.intent.forward).toBe(1)
})
