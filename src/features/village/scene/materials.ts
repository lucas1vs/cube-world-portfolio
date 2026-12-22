import { MeshBasicMaterial, MeshLambertMaterial } from 'three'

/** Material único do mundo: as cores vêm dos vértices, então toda a vila usa o mesmo programa de GPU. */
export const voxelMaterial = new MeshLambertMaterial({ vertexColors: true })

/** Distância da câmera em que a folhagem começa a sumir e em que já sumiu por completo. */
const FOLIAGE_FADE = { start: 6, end: 4.5 } as const

/**
 * Árvores: iguais ao resto do mundo, mas somem em pontilhado perto da câmera, que assim pode
 * passar por dentro das copas sem perder o personagem de vista. Não usa transparência.
 */
export const treeMaterial = new MeshLambertMaterial({ vertexColors: true })
treeMaterial.onBeforeCompile = (shader) => {
  const [start, end] = [FOLIAGE_FADE.start.toFixed(1), FOLIAGE_FADE.end.toFixed(1)]
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <clipping_planes_fragment>',
    `#include <clipping_planes_fragment>
    float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
    if (smoothstep(${end}, ${start}, length(vViewPosition)) <= grain) discard;`,
  )
}

/** Nuvens ficam além da névoa e sempre claras. */
export const cloudMaterial = new MeshBasicMaterial({ vertexColors: true, fog: false })
