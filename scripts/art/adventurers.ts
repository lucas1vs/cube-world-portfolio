import { MEN } from '../../src/features/player/models/men.ts'
import type { PartDrawing } from '../../src/features/player/models/parts.ts'
import { WOMEN } from '../../src/features/player/models/women.ts'
import { renderFaces, svgDocument, VoxelGrid, type Rgb } from './voxels.ts'

const SIZE = 160
/** Abaixo daqui, em blocos, o retrato já não mostra nada. */
const WAIST = 4

const toRgb = (color: number): Rgb => [(color >> 16) & 255, (color >> 8) & 255, color & 255]

function draw(grid: VoxelGrid, { draw }: PartDrawing) {
  draw((x, y, z, w, h, d, paint) => {
    for (let i = x; i < x + w; i++)
      for (let j = Math.max(y, WAIST); j < y + h; j++)
        for (let k = z; k < z + d; k++) grid.set(i, j, k, toRgb(typeof paint === 'number' ? paint : paint(i, j, k)))
  })
}

/** Retratos da seleção, tirados dos mesmos desenhos que viram os modelos 3D. */
export function adventurerPortraits() {
  const camera = { x: -14, y: 32, z: -95, focal: 590, centerX: -7, centerY: 5, width: SIZE, height: SIZE }
  return Object.entries({ ...MEN, ...WOMEN }).map(([id, drawing]) => {
    const grid = new VoxelGrid()
    draw(grid, drawing().body)
    return { id, svg: svgDocument(SIZE, SIZE, renderFaces(grid, camera)) }
  })
}
