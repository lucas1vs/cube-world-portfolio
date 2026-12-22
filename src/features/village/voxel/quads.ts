import { BufferAttribute, BufferGeometry, Color } from 'three'

export type Vec3 = readonly [number, number, number]

/** Oclusão de cada canto da face: 0 é o canto mais fechado e 3 é o canto livre. */
export type CornerLight = readonly [number, number, number, number]

const CORNER_BRIGHTNESS = [0.62, 0.76, 0.89, 1] as const

/** Sobra em cada borda: fecha frestas de um pixel onde uma face grande encosta em várias pequenas. */
const EDGE_OVERLAP = 0.002

/** Quanto um canto fica livre, a partir dos três blocos que o cercam na camada à frente da face. */
export function cornerLight(sideA: boolean, sideB: boolean, corner: boolean): number {
  return sideA && sideB ? 0 : 3 - Number(sideA) - Number(sideB) - Number(corner)
}

/** Acumula quadriláteros coloridos e gera uma única geometria, com a cor em cada vértice. */
export class QuadBuffer {
  private readonly positions: number[] = []
  private readonly normals: number[] = []
  private readonly colors: number[] = []
  private readonly indices: number[] = []
  private readonly linear = new Map<number, Color>()

  /** Os cantos seguem o sentido anti-horário para quem olha a face de frente. */
  add(corners: readonly [Vec3, Vec3, Vec3, Vec3], normal: Vec3, color: number, light: CornerLight) {
    const first = this.positions.length / 3
    const base = this.toLinear(color)
    const [from, , to] = corners
    corners.forEach((corner, i) => {
      const brightness = CORNER_BRIGHTNESS[light[i] as 0 | 1 | 2 | 3]
      for (const axis of [0, 1, 2] as const) {
        const outward = Math.sign(corner[axis] * 2 - from[axis] - to[axis])
        this.positions.push(corner[axis] + outward * EDGE_OVERLAP)
      }
      this.normals.push(...normal)
      this.colors.push(base.r * brightness, base.g * brightness, base.b * brightness)
    })
    // A diagonal liga os cantos mais claros, para a sombra não ficar torta.
    const start = light[0] + light[2] >= light[1] + light[3] ? 0 : 1
    const at = (offset: number) => first + ((start + offset) % 4)
    this.indices.push(at(0), at(1), at(2), at(0), at(2), at(3))
  }

  toGeometry(): BufferGeometry {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.positions), 3))
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(this.normals), 3))
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(this.colors), 3))
    geometry.setIndex(this.indices)
    geometry.computeBoundingSphere()
    return geometry
  }

  private toLinear(color: number) {
    let linear = this.linear.get(color)
    if (!linear) {
      linear = new Color(color)
      this.linear.set(color, linear)
    }
    return linear
  }
}
