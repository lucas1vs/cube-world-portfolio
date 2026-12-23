/** Cor fixa ou calculada pela posição do bloco, para tábuas, telhas e variações de tom. */
export type Paint = number | ((x: number, y: number, z: number) => number)

/** Valor de um lugar sem bloco em `cells`. */
export const EMPTY = -1

/** Modelo em blocos. O eixo y aponta para cima e a frente do modelo é o lado de z maior. */
export class VoxelGrid {
  /**
   * Cores dos blocos, com uma camada vazia em volta do modelo: quem percorre todos os blocos pode ler
   * os vizinhos direto por `strides`, sem conferir os limites a cada leitura.
   */
  readonly cells: Int32Array
  /** Quanto o índice em `cells` avança a cada passo em x, y e z. */
  readonly strides: readonly [x: number, y: number, z: number]
  readonly width: number
  readonly height: number
  readonly depth: number

  constructor(width: number, height: number, depth: number) {
    this.width = width
    this.height = height
    this.depth = depth
    this.strides = [1, width + 2, (width + 2) * (height + 2)]
    this.cells = new Int32Array(this.strides[2] * (depth + 2)).fill(EMPTY)
  }

  /** Cor do bloco, ou `undefined` quando a posição está vazia ou fora do modelo. */
  get(x: number, y: number, z: number): number | undefined {
    if (!this.contains(x, y, z)) return undefined
    const color = this.cells[this.index(x, y, z)]
    return color === EMPTY ? undefined : color
  }

  has(x: number, y: number, z: number): boolean {
    return this.contains(x, y, z) && this.cells[this.index(x, y, z)] !== EMPTY
  }

  /** Blocos fora do modelo são ignorados, para as formas poderem ser cortadas na borda. */
  set(x: number, y: number, z: number, paint: Paint) {
    if (this.contains(x, y, z)) this.cells[this.index(x, y, z)] = typeof paint === 'number' ? paint : paint(x, y, z)
  }

  /** Preenche a partir do canto (x, y, z), com largura, altura e profundidade. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint) {
    for (let i = x; i < x + w; i++)
      for (let j = y; j < y + h; j++) for (let k = z; k < z + d; k++) this.set(i, j, k, paint)
  }

  carve(x: number, y: number, z: number, w: number, h: number, d: number) {
    this.box(x, y, z, w, h, d, EMPTY)
  }

  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, paint: Paint) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let z = Math.floor(cz - rz); z <= cz + rz; z++)
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1) this.set(x, y, z, paint)
  }

  /** Cilindro em pé. */
  cylinder(cx: number, y: number, cz: number, radius: number, h: number, paint: Paint) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++)
      for (let z = Math.floor(cz - radius); z <= cz + radius; z++)
        if (Math.hypot(x - cx, z - cz) <= radius) this.box(x, y, z, 1, h, 1, paint)
  }

  private contains(x: number, y: number, z: number) {
    return x >= 0 && y >= 0 && z >= 0 && x < this.width && y < this.height && z < this.depth
  }

  /** Posição em `cells`. Vale também para a camada vazia em volta, de -1 até o tamanho do modelo. */
  index(x: number, y: number, z: number) {
    return x + 1 + this.strides[1] * (y + 1) + this.strides[2] * (z + 1)
  }
}
