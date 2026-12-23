import { hex, mix, noise, renderFaces, svgDocument, VoxelGrid, type Rgb } from './voxels.ts'

const WIDTH = 1600
const HEIGHT = 900
const NEAR = 32
const FAR = 250
const GATE_Z = 84

const GRASS_DARK = hex('#5aae35')
const GRASS_LIGHT = hex('#7ccb48')
const DIRT_DARK = hex('#b98a4e')
const DIRT_LIGHT = hex('#d6ab6c')
const WOOD = hex('#96632f')
const WOOD_DARK = hex('#6a3f20')
const STONE = hex('#a7abb1')
const STONE_DARK = hex('#8b9097')
const LANTERN = hex('#ffd65e')

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Ruído suave: manchas grandes, sem o xadrez de um sorteio por bloco. */
function patches(x: number, z: number, size: number) {
  const [ix, iz] = [Math.floor(x / size), Math.floor(z / size)]
  const [u, v] = [smooth(x / size - ix), smooth(z / size - iz)]
  const near = noise(ix, iz) * (1 - u) + noise(ix + 1, iz) * u
  const far = noise(ix, iz + 1) * (1 - u) + noise(ix + 1, iz + 1) * u
  return near * (1 - v) + far * v
}

const blend = (a: Rgb, b: Rgb, t: number) => mix(a, b, Math.round(t * 5) / 5)
const roadCenter = (z: number) => Math.round(Math.sin((z - GATE_Z) / 20) * 7)

/** Terreno em degraus: plano na vila, subindo nas laterais e nas colinas do fundo. */
function groundHeight(x: number, z: number) {
  const sides = Math.max(0, (Math.abs(x) - 56 - Math.max(0, z - 80) * 0.35) / 5)
  const hills = Math.max(0, (z - 184) / 2.2)
  if (sides + hills === 0) return 0
  return Math.max(0, Math.floor(Math.min(sides, 14) + hills * (0.5 + patches(x, z, 30)) + (patches(x, z, 12) - 0.5) * 6))
}

function addTerrain(grid: VoxelGrid) {
  for (let z = NEAR; z < FAR; z++) {
    const half = Math.ceil(z * 1.1) + 2
    for (let x = -half; x <= half; x++) {
      const top = groundHeight(x, z)
      const edge = Math.round(noise(x, z) * 1.4)
      const width = z > 112 ? 7 + (z - 112) * 1.6 : 7
      const onRoad = top === 0 && z < 138 && Math.abs(x - roadCenter(z)) <= width - edge
      const tone = patches(x, z, onRoad ? 5 : 11)
      const color = onRoad ? blend(DIRT_DARK, DIRT_LIGHT, tone) : blend(GRASS_DARK, GRASS_LIGHT, tone)
      for (let y = Math.max(0, top - 5); y < top; y++) grid.set(x, y - 1, z, DIRT_DARK)
      grid.set(x, top - 1, z, color)
    }
  }
}

/** Árvore de copa larga, formada por três volumes arredondados. */
function addRoundTree(grid: VoxelGrid, x: number, z: number, size: number, color: Rgb) {
  const base = groundHeight(x, z)
  const trunk = Math.round(size * 1.2)
  grid.box(x - 1, base, z - 1, 3, trunk + 2, 3, WOOD_DARK)
  grid.box(x - 2, base, z - 1, 5, 1, 3, WOOD_DARK)
  const blobs = [
    { dx: 0, dy: size * 1.55, r: size },
    { dx: -size * 0.7, dy: size * 1.1, r: size * 0.68 },
    { dx: size * 0.75, dy: size * 1.2, r: size * 0.65 },
  ]
  for (const { dx, dy, r } of blobs)
    for (let i = -Math.ceil(r); i <= r; i++)
      for (let j = -Math.ceil(r); j <= r; j++)
        for (let k = -Math.ceil(r); k <= r; k++) {
          if (Math.hypot(i, j * 1.2, k) > r - noise(x + i, j, z + k) * 0.7) continue
          const y = Math.round(base + dy + j)
          const light = 0.8 + Math.round(((y - base - size * 0.4) / (size * 2.4)) * 5) * 0.08
          grid.set(Math.round(x + dx + i), y, z + k, [color[0] * light, color[1] * light, color[2] * light])
        }
}

/** Pinheiro em camadas que afinam até a ponta. */
function addPine(grid: VoxelGrid, x: number, z: number, height: number) {
  const base = groundHeight(x, z)
  grid.box(x - 1, base, z - 1, 2, 5, 2, WOOD_DARK)
  const tier = 5
  for (let j = 0; j < height; j++) {
    const reach = (1 - j / height) * height * 0.32
    const radius = Math.max(0.6, reach - ((j % tier) / tier) * 2.6)
    const light = 0.82 + Math.floor(j / tier) * 0.07 + (j % tier === 0 ? -0.08 : 0)
    for (let i = -Math.ceil(radius); i <= radius; i++)
      for (let k = -Math.ceil(radius); k <= radius; k++)
        if (Math.hypot(i, k) <= radius) grid.set(x + i, base + 4 + j, z + k, [44 * light, 136 * light, 84 * light])
  }
}

function addGate(grid: VoxelGrid) {
  const z = GATE_Z
  const center = roadCenter(z)
  for (const x of [center - 18, center + 14]) {
    grid.box(x - 2, 0, z - 2, 9, 3, 8, STONE_DARK)
    grid.box(x - 1, 3, z - 1, 7, 2, 6, STONE)
    grid.box(x, 5, z, 5, 23, 4, WOOD)
    grid.box(x, 11, z - 1, 5, 1, 1, WOOD_DARK)
    grid.box(x + 1, 20, z - 3, 3, 1, 3, WOOD_DARK)
    grid.box(x + 1, 16, z - 3, 3, 4, 3, LANTERN)
    grid.box(x + 1, 15, z - 3, 3, 1, 3, WOOD_DARK)
  }
  grid.box(center - 22, 28, z, 45, 3, 4, WOOD_DARK)
  // Telhado em telhas alternadas.
  for (let step = 0; step < 6; step++) {
    const color = step % 2 === 0 ? hex('#d65a40') : hex('#c24a35')
    grid.box(center - 25 + step * 2, 31 + step, z - 2 + Math.floor(step / 2), 51 - step * 4, 1, 8 - 2 * Math.floor(step / 2), color)
  }
  for (let x = -120; x <= 100; x++) {
    if (x > center - 21 && x < center + 21) continue
    const base = groundHeight(x, z)
    if (((x % 6) + 6) % 6 < 2) grid.box(x, base, z, 1, 9, 2, WOOD)
    else for (const y of [3, 6]) grid.set(x, base + y, z + 1, WOOD_DARK)
  }
}

function addClinic(grid: VoxelGrid, x: number, z: number) {
  const wall = hex('#eef3f1')
  const teal = hex('#36aaa2')
  const tealDark = hex('#2a8d88')
  const glass = hex('#8fdcf0')
  grid.box(x, 0, z, 34, 20, 18, wall)
  grid.box(x, 0, z, 34, 2, 18, tealDark)
  grid.box(x - 1, 20, z - 2, 36, 1, 21, tealDark)
  for (let step = 0; step < 5; step++) grid.box(x + step * 2, 21 + step, z - 1 + step, 34 - step * 4, 1, 18 - step * 2, teal)
  // Entrada com toldo.
  grid.box(x + 13, 0, z - 1, 8, 10, 1, hex('#2f7d8e'))
  grid.box(x + 14, 1, z - 2, 3, 8, 1, glass)
  grid.box(x + 17, 1, z - 2, 3, 8, 1, glass)
  for (let i = 0; i < 12; i++) grid.box(x + 11 + i, 11, z - 5, 1, 1, 5, i % 4 < 2 ? wall : teal)
  for (const offset of [3, 25]) {
    grid.box(x + offset, 6, z - 1, 6, 7, 1, wall)
    grid.box(x + offset + 1, 7, z - 2, 4, 5, 1, glass)
    grid.box(x + offset, 5, z - 3, 6, 1, 2, tealDark)
  }
  // Cruz verde na fachada (a cruz vermelha é um emblema protegido).
  grid.box(x + 11, 21, z - 3, 12, 12, 2, wall)
  grid.box(x + 16, 23, z - 4, 2, 8, 1, hex('#2fa35a'))
  grid.box(x + 13, 26, z - 4, 8, 2, 1, hex('#2fa35a'))
}

function addBank(grid: VoxelGrid, x: number, z: number) {
  const stone = hex('#efe4c8')
  const wall = hex('#cdbb94')
  const gold = hex('#f3ba30')
  for (let step = 0; step < 3; step++) grid.box(x - 4 + step, step, z - 9 + step, 46 - step * 2, 1, 26, step % 2 ? STONE : hex('#c6cacf'))
  grid.box(x + 1, 3, z, 36, 21, 16, wall)
  for (const offset of [1, 8, 15, 21, 28, 34]) {
    grid.box(x + offset, 3, z - 5, 4, 1, 4, gold)
    grid.box(x + offset, 4, z - 4, 3, 17, 3, stone)
    grid.box(x + offset, 21, z - 5, 4, 2, 4, gold)
  }
  grid.box(x + 17, 3, z - 1, 5, 12, 1, hex('#2b4a78'))
  grid.box(x + 19, 8, z - 2, 1, 2, 1, gold)
  grid.box(x - 1, 23, z - 6, 41, 3, 22, stone)
  grid.box(x - 2, 26, z - 7, 43, 1, 24, gold)
  for (let step = 0; step < 9; step++) grid.box(x + step * 2, 27 + step, z - 6, 39 - step * 4, 1, 22, stone)
  // Moeda no frontão.
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.hypot(i, j) < 3.4) grid.set(x + 19 + i, 30 + j, z - 7, i === 0 && Math.abs(j) < 2 ? hex('#b9851a') : gold)
}

/** Obra da academia: base e paredes de pedra incompletas, estrutura de madeira, andaime e cerca. */
function addGymSite(grid: VoxelGrid, x: number, z: number) {
  const plank = hex('#c08a4e')
  const beam = hex('#8a5730')
  const orange = hex('#f28233')
  grid.box(x, 0, z, 36, 1, 18, STONE_DARK)
  // Pedra em fiadas que descem para o lado ainda aberto.
  for (let i = 0; i < 36; i += 3) {
    const height = i < 14 ? 8 : 4 + Math.floor(noise(i, 7) * 4)
    if (i < 13 || i > 21) grid.box(x + i, 1, z, 3, height, 2, i % 2 ? STONE : hex('#b9bdc2'))
    grid.box(x + i, 1, z + 16, 3, height + 3, 2, STONE)
  }
  grid.box(x, 9, z + 15, 22, 9, 2, plank)
  for (let k = 0; k < 18; k += 3) grid.box(x, 1, z + k, 2, 14, 3, k % 2 ? plank : hex('#b27c43'))
  // Pilares, vigas e tesouras do telhado, só com parte das tábuas.
  for (const i of [0, 12, 22, 34]) for (const k of [0, 16]) grid.box(x + i, 1, z + k, 2, 19, 2, beam)
  for (const k of [0, 16]) grid.box(x - 1, 19, z + k, k ? 38 : 26, 2, 2, beam)
  for (const i of [0, 11, 22])
    for (let step = 0; step < 9; step++) for (const k of [step, 17 - step]) grid.box(x + i, 21 + step, z + k, 2, 2, 1, beam)
  grid.box(x - 1, 30, z + 8, 27, 1, 2, beam)
  for (let step = 0; step < 6; step++) grid.box(x + 2, 22 + step, z + step, 9 - (step % 3), 1, 1, plank)
  // Andaime.
  for (const i of [23, 30, 37]) for (const k of [-5, -2]) grid.box(x + i, 0, z + k, 1, 19, 1, plank)
  for (const y of [8, 15]) grid.box(x + 22, y, z - 6, 17, 1, 5, beam)
  for (let i = 0; i < 7; i++) grid.set(x + 24 + i, 1 + i, z - 5, plank)
  // Cerca da obra com a cor do projeto.
  for (let i = -2; i < 40; i += 5) grid.box(x + i, 0, z - 9, 1, 5, 1, beam)
  grid.box(x - 3, 3, z - 9, 43, 1, 1, orange)
}

function addForest(grid: VoxelGrid) {
  const greens = [hex('#59b23c'), hex('#3f9c48'), hex('#9ccc3f')] as const
  const nearTrees = [
    [-62, 66, 13, 0], [-60, 104, 10, 2], [50, 74, 12, 1], [70, 104, 12, 0], [-86, 92, 13, 1], [-112, 100, 13, 0],
  ] as const
  for (const [x, z, size, tone] of nearTrees) addRoundTree(grid, x, z, size, greens[tone])
  for (const [x, z, height] of [[-41, 72, 30], [33, 92, 24], [-72, 112, 34], [-96, 74, 32], [62, 88, 32]] as const) addPine(grid, x, z, height)
  for (let i = 0; i < 90; i++) {
    const z = 122 + Math.floor(noise(i, 3) * 118)
    const side = i % 5 < 2 ? 1 : -1
    const clearing = z < 178 ? 80 : 0
    const x = side * (clearing + Math.floor(noise(i, 9) * Math.max(10, z * (side < 0 ? 1.05 : 0.55) - clearing)))
    if (i % 3 === 0) addRoundTree(grid, x, z, 8, greens[(i / 3) % 3 | 0] ?? greens[0])
    else addPine(grid, x, z, 20 + Math.floor(noise(i, 5) * 12))
  }
}

function addMeadow(grid: VoxelGrid) {
  const petals = [hex('#ff7c9c'), hex('#ffd84d'), hex('#ffffff'), hex('#a77bff')] as const
  for (let i = 0; i < 420; i++) {
    const z = 36 + Math.floor(noise(i, 21) * 90)
    const x = Math.floor((noise(i, 33) - 0.62) * z * 1.9)
    const y = groundHeight(x, z)
    if (Math.abs(x - roadCenter(z)) <= 9 || grid.has(x, y, z)) continue
    grid.set(x, y, z, hex('#4a9c33'))
    if (i % 4 === 0) grid.set(x, y + 1, z, petals[(i / 4) % petals.length | 0] ?? petals[0])
    else if (i % 4 === 1) grid.set(x, y + 1, z, hex('#5fb53f'))
    else grid.set(x + 1, y, z, hex('#55a83a'))
  }
}

function cloud(x: number, y: number, unit: number) {
  const block = (cx: number, cy: number, w: number, h: number, color: string) =>
    `<rect x="${x + cx * unit}" y="${y + cy * unit}" width="${w * unit}" height="${h * unit}" fill="${color}"/>`
  const rows = [block(5, 0, 6, 1, '#fff'), block(3, 1, 11, 1, '#fff'), block(1, 2, 18, 1, '#fff'), block(0, 3, 22, 1, '#fff'), block(1, 4, 20, 0.7, '#dcf1fb')]
  return `<g class="cloud">${rows.join('')}</g>`
}

export function villageArt() {
  const grid = new VoxelGrid()
  addTerrain(grid)
  addForest(grid)
  addClinic(grid, -68, 140)
  addBank(grid, -17, 156)
  addGymSite(grid, 34, 138)
  addGate(grid)
  addMeadow(grid)

  const camera = { x: 0, y: 25, z: 0, focal: 1120, centerX: 1040, centerY: 390, width: WIDTH, height: HEIGHT }
  const haze = { color: hex('#c4e8f8'), start: 90, end: FAR, max: 0.65 }
  const sky = `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#4fb0ea"/><stop offset=".5" stop-color="#cdeefb"/></linearGradient></defs><rect width="${WIDTH}" height="${HEIGHT}" fill="url(#sky)"/>`
  const clouds = cloud(90, 90, 12) + cloud(1290, 50, 13) + cloud(600, 40, 8)
  const css =
    'rect{shape-rendering:crispEdges}.cloud{animation:drift 40s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(60px)}}@media(prefers-reduced-motion:reduce){.cloud{animation:none}}'
  return svgDocument(WIDTH, HEIGHT, `${sky}${clouds}\n${renderFaces(grid, camera, haze)}`, css)
}
