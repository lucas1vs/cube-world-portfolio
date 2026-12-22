const smooth = (t: number) => t * t * (3 - 2 * t)

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/** Transição suave de 0 a 1 enquanto `value` vai de `from` até `to`. */
export const smoothstep = (from: number, to: number, value: number) => smooth(clamp01((value - from) / (to - from)))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Valor entre 0 e 1 que parece aleatório, mas é sempre igual para a mesma posição. */
export function hash(x: number, y: number, z = 0): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return n - Math.floor(n)
}

/** Ruído suave entre 0 e 1: `size` é o tamanho aproximado das manchas. */
export function patches(x: number, z: number, size: number): number {
  const [ix, iz] = [Math.floor(x / size), Math.floor(z / size)]
  const [u, v] = [smooth(x / size - ix), smooth(z / size - iz)]
  return lerp(lerp(hash(ix, iz), hash(ix + 1, iz), u), lerp(hash(ix, iz + 1), hash(ix + 1, iz + 1), u), v)
}

/** Escolhe um tom da lista, em ordem, para um valor entre 0 e 1. */
export function pick<T>(options: readonly [T, ...T[]], value: number): T {
  return options[Math.min(options.length - 1, Math.floor(clamp01(value) * options.length))] ?? options[0]
}
