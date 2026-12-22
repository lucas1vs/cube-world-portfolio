import type { RootState } from '@react-three/fiber'
import { Scene } from 'three'
import { expect, test, vi } from 'vitest'
import { watchScene } from './watchScene.ts'

/** GPU simulada: `drawFrame` faz o papel do Three.js, que avisa a cena no fim de cada quadro. */
function setup() {
  const canvas = document.createElement('canvas')
  const scene = new Scene()
  const shadowMap = { autoUpdate: true, needsUpdate: false }
  const invalidate = vi.fn()
  const onVisibleChange = vi.fn()
  const state = { gl: { domElement: canvas, shadowMap }, scene, invalidate } as unknown as RootState
  const stop = watchScene(state, onVisibleChange)
  const drawFrame = () => (scene.onAfterRender as () => void)()
  const emit = (type: string) => {
    const event = new Event(type, { cancelable: true })
    canvas.dispatchEvent(event)
    return event
  }
  return { shadowMap, invalidate, onVisibleChange, stop, drawFrame, emit }
}

test('a cena só é anunciada depois do primeiro quadro, e uma única vez', () => {
  const { invalidate, onVisibleChange, drawFrame } = setup()
  expect(invalidate).toHaveBeenCalledTimes(1)
  expect(onVisibleChange).not.toHaveBeenCalled()

  drawFrame()
  drawFrame()
  expect(onVisibleChange.mock.calls).toEqual([[true]])
})

test('na perda do contexto, esconde a cena e pede a restauração ao navegador', () => {
  const { onVisibleChange, drawFrame, emit } = setup()
  drawFrame()

  expect(emit('webglcontextlost').defaultPrevented).toBe(true)
  expect(onVisibleChange).toHaveBeenLastCalledWith(false)
})

test('na recuperação, pede um quadro com sombra nova e só então mostra a cena', () => {
  const { shadowMap, invalidate, onVisibleChange, drawFrame, emit } = setup()
  drawFrame()
  emit('webglcontextlost')
  shadowMap.needsUpdate = false
  invalidate.mockClear()

  emit('webglcontextrestored')
  expect(invalidate).toHaveBeenCalledTimes(1)
  expect(shadowMap.needsUpdate).toBe(true)
  expect(onVisibleChange).toHaveBeenLastCalledWith(false)

  drawFrame()
  expect(onVisibleChange).toHaveBeenLastCalledWith(true)
})

test('se o contexto cair antes do primeiro quadro, a cena não é anunciada', () => {
  const { onVisibleChange, drawFrame, emit } = setup()
  emit('webglcontextlost')
  drawFrame()

  expect(onVisibleChange.mock.calls).toEqual([[false]])
})

test('depois de encerrado, não reage mais ao canvas nem a quadros', () => {
  const { invalidate, onVisibleChange, stop, drawFrame, emit } = setup()
  stop()
  invalidate.mockClear()

  expect(emit('webglcontextlost').defaultPrevented).toBe(false)
  emit('webglcontextrestored')
  drawFrame()
  expect(invalidate).not.toHaveBeenCalled()
  expect(onVisibleChange).not.toHaveBeenCalled()
})
