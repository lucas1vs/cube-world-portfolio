export interface Circle {
  x: number
  z: number
  radius: number
}

/** Retângulo alinhado ao mundo, visto de cima. */
export interface Box {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

/** O que bloqueia o personagem. Para o controlador, não importa se é árvore, cerca ou parede. */
export type Obstacle = Circle | Box

/** Caixa com altura, para a câmera não atravessar construções. */
export interface Volume extends Box {
  bottom: number
  top: number
}

/** Tudo o que o personagem e a câmera precisam saber sobre o lugar onde estão. */
export interface WalkableWorld {
  /** Altura em que se pisa, incluindo degraus e tablados. */
  heightAt: (x: number, z: number) => number
  obstacles: readonly Obstacle[]
  cameraBlockers: readonly Volume[]
  /** Devolve o próprio ponto ou, fora da área explorável, o ponto correspondente na borda. */
  confine: (x: number, z: number) => readonly [x: number, z: number]
}
