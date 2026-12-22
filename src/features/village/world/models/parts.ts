import type { Paint, VoxelGrid } from '../../voxel/VoxelGrid.ts'
import { hash, pick } from '../noise.ts'
import { palette } from '../palette.ts'

/** Mistura tons por bloco, para superfícies grandes não ficarem chapadas. */
export const speckle =
  (...tones: readonly [number, ...number[]]): Paint =>
  (x, y, z) =>
    pick(tones, hash(x, y, z))

/** Tijolos ou pedras de `w` por `h` blocos, com as fileiras desencontradas. */
export const bricks =
  (w: number, h: number, ...tones: readonly [number, ...number[]]): Paint =>
  (x, y, z) => {
    const row = Math.floor(y / h)
    return pick(tones, hash(Math.floor((x + z + (row % 2) * (w / 2)) / w), row))
  }

/** Fileiras de telhas: alterna os tons por altura e escurece algumas peças. */
export const tiles =
  (light: number, base: number, dark: number): Paint =>
  (x, y, z) => {
    const chance = hash(Math.floor((x + (y % 2) * 2) / 4), y, Math.floor((z + (y % 2) * 2) / 4))
    if (chance > 0.86) return dark
    return y % 3 === 0 ? light : base
  }

interface Roof {
  x: number
  y: number
  z: number
  /** Medidas da parede que o telhado cobre. */
  w: number
  d: number
  /** Direção da cumeeira. */
  ridge: 'x' | 'z'
  overhang: number
  wall: Paint
  roof: Paint
  trim: Paint
}

/** Telhado de duas águas com beiral. Preenche a empena com a cor da parede. */
export function gableRoof(grid: VoxelGrid, { x, y, z, w, d, ridge, overhang, wall, roof, trim }: Roof) {
  const alongX = ridge === 'x'
  const [span, length] = alongX ? [d, w] : [w, d]
  const place = (across: number, height: number, along: number, size: number, run: number, paint: Paint) => {
    if (alongX) grid.box(x + along, y + height, z + across, run, 1, size, paint)
    else grid.box(x + across, y + height, z + along, size, 1, run, paint)
  }
  const layers = Math.ceil(span / 2) + overhang
  for (let i = 0; i < layers; i++) {
    const left = i - overhang
    const right = span + overhang - i
    const height = i - overhang + 1
    const inner = right - left - 4
    if (inner > 0 && height > 0) place(left + 2, height - 1, 0, inner, length, wall)
    for (const [start, end] of right - left <= 4 ? [[left, right] as const] : [[left, left + 2] as const, [right - 2, right] as const]) {
      place(start, height, -overhang, end - start, length + overhang * 2, roof)
      // Tábua clara na ponta do beiral, que desenha o contorno da empena.
      place(start, height, -overhang, end - start, 1, trim)
      place(start, height, length + overhang - 1, end - start, 1, trim)
    }
  }
}

interface Window {
  x: number
  y: number
  z: number
  w: number
  h: number
  frame: Paint
}

/** Janela na fachada da frente: moldura saliente, vidro com brilho e peitoril. `z` é a camada da moldura. */
export function frontWindow(grid: VoxelGrid, { x, y, z, w, h, frame }: Window) {
  grid.box(x, y, z, w, h, 1, frame)
  grid.box(x + 1, y + 1, z, w - 2, h - 2, 1, (i, j) => ((i - x + (j - y)) % 7 < 2 ? palette.glassLight : palette.glass))
  if (w >= 7) grid.box(x + Math.floor(w / 2), y + 1, z, 1, h - 2, 1, frame)
  grid.box(x - 1, y - 1, z, w + 2, 1, 2, frame)
}

/** Janela igual, em uma parede lateral. `x` é a camada da moldura. */
export function sideWindow(grid: VoxelGrid, { x, y, z, w, h, frame }: Window) {
  grid.box(x, y, z, 1, h, w, frame)
  grid.box(x, y + 1, z + 1, 1, h - 2, w - 2, (_, j, k) => ((k - z + (j - y)) % 7 < 2 ? palette.glassLight : palette.glass))
  if (w >= 7) grid.box(x, y + 1, z + Math.floor(w / 2), 1, h - 2, 1, frame)
}

/** Floreira de fachada. */
export function planter(grid: VoxelGrid, x: number, y: number, z: number, w: number, petal: number) {
  grid.box(x, y, z, w, 2, 2, palette.woodDark)
  grid.box(x, y + 2, z, w, 1, 2, speckle(palette.leaf[1], palette.leaf[2], palette.leaf[3]))
  for (let i = 0; i < w; i += 2) grid.set(x + i, y + 3, z + (i % 4 === 0 ? 0 : 1), petal)
}

interface RoundedBox {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  radius: number
  paint: Paint
}

/** Bloco com os cantos verticais arredondados. */
export function roundedBox(grid: VoxelGrid, { x, y, z, w, h, d, radius, paint }: RoundedBox) {
  for (let i = 0; i < w; i++)
    for (let k = 0; k < d; k++) {
      // Distância até o centro do canto; zero em toda a parte reta.
      const outX = Math.max(radius - i - 0.5, i + 0.5 - (w - radius), 0)
      const outZ = Math.max(radius - k - 0.5, k + 0.5 - (d - radius), 0)
      if (Math.hypot(outX, outZ) <= radius) grid.box(x + i, y, z + k, 1, h, 1, paint)
    }
}

/** Disco em pé com o eixo em x, como uma anilha. O que fica abaixo de y = 0 é cortado pelo chão. */
export function plate(grid: VoxelGrid, x: number, cy: number, cz: number, radius: number, w: number, paint: Paint) {
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= cy + radius; y++)
    for (let z = Math.floor(cz - radius); z <= cz + radius; z++)
      if (Math.hypot(y - cy, z - cz) <= radius) grid.box(x, y, z, w, 1, 1, paint)
}

/** Moeda de frente para a praça: borda dupla e um cifrão em relevo. `z` é a camada da face. */
export function coin(grid: VoxelGrid, cx: number, cy: number, z: number, radius: number, thickness: number, tones: { face: number; rim: number }) {
  for (let x = Math.floor(cx - radius); x <= cx + radius; x++)
    for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
      const distance = Math.hypot(x - cx, y - cy)
      if (distance > radius) continue
      const rim = distance > radius - 1.6
      grid.box(x, y, z - thickness + 1, 1, 1, thickness, rim ? tones.rim : tones.face)
    }
  const symbol = ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..']
  symbol.forEach((row, line) =>
    [...row].forEach((dot, i) => {
      if (dot === '#') grid.set(Math.round(cx) - 2 + i, Math.round(cy) + 3 - line, z + 1, tones.rim)
    }),
  )
}
