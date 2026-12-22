import { PerspectiveCamera, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { framePreview } from './camera.ts'

test.each([
  ['computador', 1440, 750, { x: 540, y: 16, width: 860, height: 660 }],
  ['notebook baixo', 1280, 560, { x: 500, y: 16, width: 740, height: 470 }],
  ['tela estreita', 390, 760, { x: 12, y: 8, width: 366, height: 260 }],
])('em %s, o personagem inteiro cabe na área livre e fica no centro dela', (_, width, height, stage) => {
  const { position, lookAt, fov, shiftX, shiftY } = framePreview([0, 1, 28], 0, width, height, stage)
  const camera = new PerspectiveCamera(fov, width / height)
  camera.position.set(...position)
  camera.lookAt(...lookAt)
  camera.setViewOffset(width, height, shiftX, shiftY, width, height)
  camera.updateMatrixWorld()
  const onScreen = (x: number, y: number) => {
    const point = new Vector3(x, 1 + y, 28).project(camera)
    return { x: ((point.x + 1) / 2) * width, y: ((1 - point.y) / 2) * height }
  }
  // Pés e apelido acima do chapéu mais alto.
  const [feet, top] = [onScreen(0, 0), onScreen(0, 3.45)]
  expect(feet.y).toBeLessThan(stage.y + stage.height)
  expect(top.y).toBeGreaterThan(stage.y)
  expect(Math.abs(feet.x - (stage.x + stage.width / 2))).toBeLessThan(2)
  for (const side of [-1.2, 1.2]) {
    expect(onScreen(side, 1).x).toBeGreaterThan(stage.x)
    expect(onScreen(side, 1).x).toBeLessThan(stage.x + stage.width)
  }
})
