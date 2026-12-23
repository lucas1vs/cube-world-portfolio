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

test('acumula o arraste e a rolagem até a próxima leitura', () => {
  input.turn(10, -4)
  input.turn(5, 1)
  const wheel = new WheelEvent('wheel', { deltaY: 120, cancelable: true })
  window.dispatchEvent(wheel)

  expect(wheel.defaultPrevented).toBe(true)
  expect(input.takeLook()).toEqual({ x: 15, y: -3, scroll: 120 })
  expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 0 })
})

test('ao encerrar, solta as teclas e não ouve mais nada', () => {
  key('keydown', 'KeyW')
  input.turn(10, 0)
  stop()
  expect(input.intent).toEqual({ forward: 0, right: 0 })

  key('keydown', 'KeyW')
  window.dispatchEvent(new WheelEvent('wheel', { deltaY: 40 }))
  expect(input.intent).toEqual({ forward: 0, right: 0 })
  expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 0 })
})

test('o analógico entra na mesma intenção das teclas e se solta com elas ao encerrar', () => {
  input.tilt({ forward: 0.5, right: -0.25 })
  expect(input.intent).toEqual({ forward: 0.5, right: -0.25 })
  key('keydown', 'KeyD')
  expect(input.intent).toEqual({ forward: 0.5, right: 0.75 })
  stop()
  expect(input.intent).toEqual({ forward: 0, right: 0 })
})

test('mover o mouse sem arrastar não gira a câmera', () => {
  window.dispatchEvent(Object.assign(new Event('mousemove'), { movementX: 10, movementY: 5 }))
  expect(input.takeLook()).toEqual({ x: 0, y: 0, scroll: 0 })
})
