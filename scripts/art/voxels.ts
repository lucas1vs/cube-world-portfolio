/** Grade de voxels e projeção em perspectiva para SVG, usada só para gerar as ilustrações. */

export type Rgb = readonly [number, number, number]

export function hex(value: string): Rgb {
  const n = parseInt(value.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mix(a: Rgb, b: Rgb, amount: number): Rgb {
  const channel = (i: 0 | 1 | 2) => a[i] + (b[i] - a[i]) * amount
  return [channel(0), channel(1), channel(2)]
}

/** Valor pseudoaleatório entre 0 e 1, sempre igual para a mesma posição. */
export function noise(x: number, y: number, z = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return n - Math.floor(n)
}

export class VoxelGrid {
  private readonly cells = new Map<string, Rgb>()

  set(x: number, y: number, z: number, color: Rgb) {
    this.cells.set(`${x},${y},${z}`, color)
  }

  /** Preenche um bloco a partir do canto (x, y, z), com largura, altura e profundidade. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: Rgb) {
    for (let i = 0; i < w; i++)
      for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, color)
  }

  get(x: number, y: number, z: number) {
    return this.cells.get(`${x},${y},${z}`)
  }

  has(x: number, y: number, z: number) {
    return this.cells.has(`${x},${y},${z}`)
  }

  *entries() {
    for (const [key, color] of this.cells) {
      const [x = 0, y = 0, z = 0] = key.split(',').map(Number)
      yield { x, y, z, color }
    }
  }
}

export interface Camera {
  x: number
  y: number
  z: number
  focal: number
  /** Ponto da imagem para onde a câmera aponta. */
  centerX: number
  centerY: number
  width: number
  height: number
}

interface Haze {
  color: Rgb
  start: number
  end: number
  max: number
}

interface Face {
  z: number
  /** Tampos e laterais (0) ficam atrás das frentes (1) na mesma fatia de profundidade. */
  layer: 0 | 1
  /** Distância até o eixo da câmera: o que está mais longe do eixo é desenhado antes. */
  side: number
  y: number
  color: Rgb
  points: [number, number][]
}

const LIGHT = { top: 1.1, front: 0.95, side: 0.76 }

export function renderFaces(grid: VoxelGrid, camera: Camera, haze?: Haze): string {
  const project = (x: number, y: number, z: number): [number, number] => {
    const scale = camera.focal / (z - camera.z)
    return [camera.centerX + (x - camera.x) * scale, camera.centerY - (y - camera.y) * scale]
  }

  const shade = (color: Rgb, light: number, z: number): Rgb => {
    const lit: Rgb = [color[0] * light, color[1] * light, color[2] * light]
    if (!haze) return lit
    const depth = (z - haze.start) / (haze.end - haze.start)
    return mix(lit, haze.color, Math.min(1, Math.max(0, depth)) * haze.max)
  }

  const same = (x: number, y: number, z: number, color: Rgb) => {
    const other = grid.get(x, y, z)
    return other !== undefined && toHex(other) === toHex(color)
  }
  const isFront = (x: number, y: number, z: number) => !grid.has(x, y, z - 1)
  const isTop = (x: number, y: number, z: number) => y + 1 < camera.y && !grid.has(x, y + 1, z)

  const faces: Face[] = []
  const doneFronts = new Set<string>()
  for (const { x, y, z, color } of grid.entries()) {
    // Frentes: retângulos da mesma cor viram uma face só.
    if (isFront(x, y, z) && !doneFronts.has(`${x},${y},${z}`)) {
      const joins = (i: number, j: number) => same(i, j, z, color) && isFront(i, j, z) && !doneFronts.has(`${i},${j},${z}`)
      let [x0, x1, y1] = [x, x, y]
      while (joins(x0 - 1, y)) x0--
      while (joins(x1 + 1, y)) x1++
      const rowJoins = (j: number) => {
        for (let i = x0; i <= x1; i++) if (!joins(i, j)) return false
        return true
      }
      while (rowJoins(y1 + 1)) y1++
      for (let i = x0; i <= x1; i++) for (let j = y; j <= y1; j++) doneFronts.add(`${i},${j},${z}`)
      const points = [project(x0, y, z), project(x1 + 1, y, z), project(x1 + 1, y1 + 1, z), project(x0, y1 + 1, z)]
      faces.push({ z, side: 0, y, layer: 1, color: shade(color, LIGHT.front, z), points })
    }

    // Tampos: faixas horizontais da mesma cor, sem cruzar o eixo da câmera.
    const startsRow = !(same(x - 1, y, z, color) && isTop(x - 1, y, z)) || x === Math.ceil(camera.x)
    if (isTop(x, y, z) && startsRow) {
      const top = y + 1
      let x1 = x
      while (x1 + 1 !== Math.ceil(camera.x) && same(x1 + 1, y, z, color) && isTop(x1 + 1, y, z)) x1++
      const points = [project(x, top, z), project(x1 + 1, top, z), project(x1 + 1, top, z + 1), project(x, top, z + 1)]
      const side = Math.min(Math.abs(x + 0.5 - camera.x), Math.abs(x1 + 0.5 - camera.x))
      faces.push({ z, side, y, layer: 0, color: shade(color, LIGHT.top, z), points })
    }

    // Laterais voltadas para o eixo da câmera.
    const inner = x >= camera.x ? x : x + 1
    const neighbor = x >= camera.x ? x - 1 : x + 1
    const isSide = (j: number) => !grid.has(neighbor, j, z)
    if (isSide(y) && !(same(x, y - 1, z, color) && isSide(y - 1))) {
      let y1 = y
      while (same(x, y1 + 1, z, color) && isSide(y1 + 1)) y1++
      const points = [project(inner, y, z), project(inner, y1 + 1, z), project(inner, y1 + 1, z + 1), project(inner, y, z + 1)]
      faces.push({ z, side: Math.abs(x + 0.5 - camera.x), y, layer: 0, color: shade(color, LIGHT.side, z), points })
    }
  }

  faces.sort((a, b) => b.z - a.z || a.layer - b.layer || b.side - a.side || a.y - b.y)
  return toPaths(visibleFaces(faces.filter((face) => isInFrame(face, camera)), camera))
}

function isInFrame({ points }: Face, { width, height }: Camera) {
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  return Math.max(...xs) > 0 && Math.min(...xs) < width && Math.max(...ys) > 0 && Math.min(...ys) < height
}

/** Descarta faces totalmente encobertas, pintando os índices em ordem num quadro de baixa resolução. */
function visibleFaces(faces: Face[], { width, height }: Camera): Face[] {
  const owner = new Int32Array(width * height).fill(-1)
  faces.forEach(({ points }, index) => {
    const xs = points.map(([x]) => x)
    const ys = points.map(([, y]) => y)
    const [left, right] = [Math.max(0, Math.floor(Math.min(...xs))), Math.min(width - 1, Math.ceil(Math.max(...xs)))]
    const [top, bottom] = [Math.max(0, Math.floor(Math.min(...ys))), Math.min(height - 1, Math.ceil(Math.max(...ys)))]
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) if (contains(points, x + 0.5, y + 0.5)) owner[y * width + x] = index
  })
  const visible = new Set(owner)
  return faces.filter((_, index) => visible.has(index))
}

function contains(points: Face['points'], x: number, y: number) {
  const sides = points.map(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length] ?? [ax, ay]
    return (bx - ax) * (y - ay) - (by - ay) * (x - ax)
  })
  return sides.every((side) => side >= 0) || sides.every((side) => side <= 0)
}

/** Junta faces seguidas da mesma cor em um único <path>, para reduzir o arquivo. */
function toPaths(faces: Face[]): string {
  const paths: { color: string; d: string }[] = []
  for (const face of faces) {
    const color = toHex(face.color)
    const [start, ...rest] = face.points.map(([x, y]) => [Math.round(x), Math.round(y)] as const)
    if (!start) continue
    let [px, py] = start
    let d = `M${px} ${py}l`
    d += rest
      .map(([x, y]) => {
        const step = `${x - px} ${y - py}`
        ;[px, py] = [x, y]
        return step
      })
      .join(' ')
    d += 'z'
    const last = paths.at(-1)
    if (last?.color === color) last.d += d
    else paths.push({ color, d })
  }
  return paths.map(({ color, d }) => `<path color="${color}" d="${d}"/>`).join('\n')
}

/** Arredonda os canais, para que faces vizinhas repitam a mesma cor. */
function toHex(color: Rgb) {
  const channel = (value: number) => Math.min(255, Math.max(0, Math.round(value / 6) * 6))
  return `#${color.map((value) => channel(value).toString(16).padStart(2, '0')).join('')}`
}

export function svgDocument(width: number, height: number, body: string, css = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
<style>path{fill:currentColor;stroke:currentColor;stroke-width:.8}${css}</style>
${body}
</svg>
`
}
