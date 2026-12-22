import { MeshBasicMaterial, MeshLambertMaterial, Vector4, type WebGLProgramParametersWithUniforms } from 'three'
import { villageClock } from './villageClock.ts'

type Shader = WebGLProgramParametersWithUniforms

/** Material único do mundo: as cores vêm dos vértices, então toda a vila usa o mesmo programa de GPU. */
export const voxelMaterial = new MeshLambertMaterial({ vertexColors: true })

/** Troca um trecho do shader do Three.js. Falha cedo se uma atualização da biblioteca o renomear. */
function patch(source: string, chunk: string, code: string) {
  if (!source.includes(chunk)) throw new Error(`O shader do Three.js não tem mais ${chunk}`)
  return source.replace(chunk, code)
}

interface Sway {
  /** Altura local em que o balanço começa. Abaixo dela, como no tronco, nada se move. */
  from: number
  /** Deslocamento, em unidades, para cada unidade acima de `from`. */
  bend: number
  speed: number
}

/**
 * Vento na GPU: inclina cada cópia a partir de `from`, sem custo de CPU por planta.
 * As rajadas atravessam a vila em faixas, então só uma parte da vegetação se mexe de cada vez.
 * O deslocamento entra depois da posição no mundo, e as sombras já calculadas ficam no lugar.
 */
function addWind(shader: Shader, { from, bend, speed }: Sway) {
  shader.uniforms.villageTime = villageClock.time
  shader.uniforms.sway = { value: new Vector4(from, bend, speed, 0) }
  shader.vertexShader = patch(
    `uniform float villageTime;\nuniform vec4 sway;\n${shader.vertexShader}`,
    '#include <project_vertex>',
    `#include <project_vertex>
    #ifdef USE_INSTANCING
      vec2 root = instanceMatrix[3].xz;
      float phase = root.x * 0.7 + root.y * 1.1;
      float gust = 0.25 + 0.75 * smoothstep(-0.2, 1.0, sin(root.x * 0.11 + root.y * 0.07 - villageTime * 0.55));
      float lean = max(0.0, transformed.y - sway.x) * sway.y * gust;
      vec3 push = vec3(sin(villageTime * sway.z + phase), 0.0, 0.6 * sin(villageTime * sway.z * 0.73 + phase * 1.7)) * lean;
      mvPosition.xyz += (viewMatrix * vec4(push, 0.0)).xyz;
      gl_Position = projectionMatrix * mvPosition;
    #endif`,
  )
}

/** Flores, capim e arbustos. */
function plantMaterial(sway: Sway) {
  const material = new MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (shader) => addWind(shader, sway)
  return material
}
export const grassMaterial = plantMaterial({ from: 0, bend: 0.13, speed: 1.9 })
export const bushMaterial = plantMaterial({ from: 0.3, bend: 0.035, speed: 1.3 })

/** Distância da câmera em que a folhagem começa a sumir e em que já sumiu por completo. */
const FOLIAGE_FADE = { start: 6, end: 4.5 } as const

/**
 * Árvores: iguais ao resto do mundo, mas somem em pontilhado perto da câmera, que assim pode
 * passar por dentro das copas sem perder o personagem de vista. Não usa transparência.
 * Só a copa balança.
 */
export const treeMaterial = new MeshLambertMaterial({ vertexColors: true })
treeMaterial.onBeforeCompile = (shader) => {
  addWind(shader, { from: 2.6, bend: 0.017, speed: 0.9 })
  const [start, end] = [FOLIAGE_FADE.start.toFixed(1), FOLIAGE_FADE.end.toFixed(1)]
  shader.fragmentShader = patch(
    shader.fragmentShader,
    '#include <clipping_planes_fragment>',
    `#include <clipping_planes_fragment>
    float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
    if (smoothstep(${end}, ${start}, length(vViewPosition)) <= grain) discard;`,
  )
}

/** Tecido preso pelo lado de x = 0: a onda cresce até a ponta solta e as dobras clareiam e escurecem. */
export const flagMaterial = new MeshLambertMaterial({ vertexColors: true })
flagMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.villageTime = villageClock.time
  shader.vertexShader = patch(
    `uniform float villageTime;\n${shader.vertexShader}`,
    '#include <begin_vertex>',
    `#include <begin_vertex>
    float along = position.x;
    float fold = along * 3.2 - villageTime * 3.4 + position.y * 0.7;
    #ifdef USE_INSTANCING
      fold += instanceMatrix[3].x;
    #endif
    float loose = min(1.0, along / 1.4);
    transformed.z += sin(fold) * 0.13 * loose;
    transformed.y -= (0.05 + 0.03 * sin(villageTime * 1.1)) * along * loose;
    vColor.rgb *= 1.0 + cos(fold) * 0.13 * loose;`,
  )
}

/**
 * Água da fonte. Os anéis saem do centro e os fios descem, sempre em blocos inteiros e em poucos tons,
 * para a água continuar parecendo feita de voxels.
 */
export const waterMaterial = new MeshLambertMaterial({ vertexColors: true })
waterMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.villageTime = villageClock.time
  shader.vertexShader = patch(
    `varying vec3 vWater;\nvarying float vTop;\n${shader.vertexShader}`,
    '#include <begin_vertex>',
    `#include <begin_vertex>
    vWater = position;
    vTop = normal.y;`,
  )
  shader.fragmentShader = patch(
    `uniform float villageTime;\nvarying vec3 vWater;\nvarying float vTop;\n${shader.fragmentShader}`,
    '#include <color_fragment>',
    `#include <color_fragment>
    vec3 cell = floor(vWater / 0.2 + 0.01);
    float grit = fract(sin(dot(cell.xz, vec2(12.9898, 78.233))) * 43758.5453);
    float wave = vTop > 0.5
      ? sin(length(cell.xz + 0.5) * 1.15 - villageTime * 2.6 + grit * 1.6)
      : sin(cell.y * 1.5 + villageTime * 7.0 + grit * 2.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.92, 1.0), 0.6 * step(0.55, wave) + 0.3 * step(0.86, wave));
    diffuseColor.rgb *= 1.0 - 0.12 * step(wave, -0.6);`,
  )
}

/** Respingos: cada cópia salta de onde o fio cai, em um tempo próprio, e encolhe antes de sumir. */
export const splashMaterial = new MeshBasicMaterial({ color: 0xd9f7ff })
splashMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.villageTime = villageClock.time
  shader.vertexShader = patch(
    `uniform float villageTime;\n${shader.vertexShader}`,
    '#include <begin_vertex>',
    `#include <begin_vertex>
    #ifdef USE_INSTANCING
      float seed = fract(float(gl_InstanceID) * 0.618034);
      float flight = fract(villageTime * (1.1 + seed * 0.4) + seed * 7.0);
      float heading = float(gl_InstanceID) * 2.4;
      transformed *= 1.0 - flight * flight;
      transformed += vec3(cos(heading) * 0.42 * flight, (1.9 + seed) * flight * (1.0 - flight), sin(heading) * 0.42 * flight);
    #endif`,
  )
}

/** Nuvens ficam além da névoa e sempre claras. */
export const cloudMaterial = new MeshBasicMaterial({ vertexColors: true, fog: false })
