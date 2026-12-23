import type { BufferGeometry } from 'three'
import { cornerLight, QuadBuffer, type CornerLight, type Vec3 } from './quads.ts'
import { EMPTY, type VoxelGrid } from './VoxelGrid.ts'

/**
 * Cor e luz dos quatro cantos de uma face em um número só. Comparar faces vizinhas é a conta mais repetida
 * da montagem da vila, e assim ela não cria um objeto por bloco.
 */
export const packFace = (color: number, a: number, b: number, c: number, d: number) =>
  color * 256 + a * 64 + b * 16 + c * 4 + d
/** Posição sem face visível. */
export const NO_FACE = -1

const packedColor = (face: number) => Math.floor(face / 256)
const packedLight = (face: number) => {
  const bits = face % 256
  return [bits >> 6, (bits >> 4) & 3, (bits >> 2) & 3, bits & 3] as const
}

interface Options {
  /** Tamanho de cada bloco, em unidades do mundo. */
  voxelSize: number
  /** Camadas que ficam abaixo do chão, para o modelo não flutuar em terreno irregular. */
  sunken?: number
  /** Modelos no alto, vistos por baixo, também precisam da face da base. */
  floating?: boolean
}

/**
 * Converte os blocos em uma malha com a origem no centro da base.
 * Só gera faces visíveis e junta as vizinhas iguais em um único quadrilátero.
 */
export function buildVoxelGeometry(grid: VoxelGrid, { voxelSize, sunken = 0, floating = false }: Options): BufferGeometry {
  const quads = new QuadBuffer()
  const { cells } = grid
  const size = [grid.width, grid.height, grid.depth] as const
  const toWorld = ([x, y, z]: Vec3): Vec3 => [
    (x - grid.width / 2) * voxelSize,
    (y - sunken) * voxelSize,
    (z - grid.depth / 2) * voxelSize,
  ]

  for (const axis of [0, 1, 2] as const) {
    const uAxis = ((axis + 1) % 3) as 0 | 1 | 2
    const vAxis = ((axis + 2) % 3) as 0 | 1 | 2
    const [uSize, vSize] = [size[uAxis], size[vAxis]]
    const [uStep, vStep] = [grid.strides[uAxis], grid.strides[vAxis]]
    const point = (layer: number, u: number, v: number): Vec3 => {
      const position: [number, number, number] = [0, 0, 0]
      position[axis] = layer
      position[uAxis] = u
      position[vAxis] = v
      return position
    }

    for (const direction of [1, -1] as const) {
      // A base apoiada no chão nunca aparece.
      const firstLayer = axis === 1 && direction === -1 && !floating ? 1 : 0
      const normal: [number, number, number] = [0, 0, 0]
      normal[axis] = direction

      for (let layer = firstLayer; layer < size[axis]; layer++) {
        const first = grid.index(...point(layer, 0, 0))
        const faceAt = (u: number, v: number) => {
          const here = first + u * uStep + v * vStep
          const color = cells[here] ?? EMPTY
          const ahead = here + direction * grid.strides[axis]
          if (color === EMPTY || cells[ahead] !== EMPTY) return NO_FACE
          const solid = (offset: number) => cells[ahead + offset] !== EMPTY
          const [left, right, below, above] = [solid(-uStep), solid(uStep), solid(-vStep), solid(vStep)]
          return packFace(
            color,
            cornerLight(left, below, solid(-uStep - vStep)),
            cornerLight(right, below, solid(uStep - vStep)),
            cornerLight(right, above, solid(uStep + vStep)),
            cornerLight(left, above, solid(-uStep + vStep)),
          )
        }
        const plane = direction === 1 ? layer + 1 : layer

        mergeFaces(uSize, vSize, faceAt, (u, v, w, h, color, light) => {
          const [a, b, c, d] = [
            toWorld(point(plane, u, v)),
            toWorld(point(plane, u + w, v)),
            toWorld(point(plane, u + w, v + h)),
            toWorld(point(plane, u, v + h)),
          ]
          if (direction === 1) quads.add([a, b, c, d], normal, color, light)
          else quads.add([a, d, c, b], normal, color, [light[0], light[3], light[2], light[1]])
        })
      }
    }
  }
  return quads.toGeometry()
}

/** Percorre uma camada e junta as faces de mesma cor e mesma luz em retângulos. `faceAt` devolve `packFace` ou `NO_FACE`. */
export function mergeFaces(
  uSize: number,
  vSize: number,
  faceAt: (u: number, v: number) => number,
  emit: (u: number, v: number, w: number, h: number, color: number, light: CornerLight) => void,
) {
  const faces = new Float64Array(uSize * vSize).fill(NO_FACE)
  // Quase todo bloco é cercado por outros ou está vazio: só os que têm face entram na segunda volta.
  const visible: number[] = []
  for (let v = 0; v < vSize; v++)
    for (let u = 0; u < uSize; u++) {
      const face = faceAt(u, v)
      if (face === NO_FACE) continue
      faces[v * uSize + u] = face
      visible.push(v * uSize + u)
    }

  for (const at of visible) {
    const face = faces[at] ?? NO_FACE
    // Já entrou no retângulo de uma face anterior.
    if (face === NO_FACE) continue
    const [u, v] = [at % uSize, Math.floor(at / uSize)]
    const light = packedLight(face)
    const [a, b, c, d] = light
    const matches = (i: number, j: number) => faces[j * uSize + i] === face

    // Só cresce no sentido em que a luz não varia; senão o degradê seria esticado.
    let w = 1
    if (a === b && d === c) while (u + w < uSize && matches(u + w, v)) w++
    let h = 1
    const rowMatches = (row: number) => {
      for (let i = u; i < u + w; i++) if (!matches(i, row)) return false
      return true
    }
    if (a === d && b === c) while (v + h < vSize && rowMatches(v + h)) h++

    for (let j = v; j < v + h; j++) faces.fill(NO_FACE, j * uSize + u, j * uSize + u + w)
    emit(u, v, w, h, packedColor(face), light)
  }
}
