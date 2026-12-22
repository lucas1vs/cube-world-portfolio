import { MeshBasicMaterial, MeshLambertMaterial } from 'three'

/** Material único do mundo: as cores vêm dos vértices, então toda a vila usa o mesmo programa de GPU. */
export const voxelMaterial = new MeshLambertMaterial({ vertexColors: true })

/** Nuvens ficam além da névoa e sempre claras. */
export const cloudMaterial = new MeshBasicMaterial({ vertexColors: true, fog: false })
