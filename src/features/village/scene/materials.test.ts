import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three'
import { expect, test } from 'vitest'
import { bushMaterial, flagMaterial, grassMaterial, splashMaterial, treeMaterial, waterMaterial } from './materials.ts'
import { villageClock } from './villageClock.ts'

/** Faz o que o Three.js faz antes de compilar: entrega o shader original para o material alterar. */
function compile(material: Material) {
  const { vertexShader, fragmentShader } = material === splashMaterial ? ShaderLib.basic : ShaderLib.lambert
  const shader = { uniforms: {}, vertexShader, fragmentShader } as WebGLProgramParametersWithUniforms
  material.onBeforeCompile(shader, {} as WebGLRenderer)
  return shader
}

test.each(Object.entries({ grassMaterial, bushMaterial, treeMaterial, flagMaterial, waterMaterial, splashMaterial }))(
  'segue o relógio da vila, e por isso para com ele: %s',
  (_, material) => {
    const { uniforms, vertexShader, fragmentShader } = compile(material)
    expect(uniforms.villageTime).toBe(villageClock.time)
    expect(vertexShader + fragmentShader).toMatch(/[-+*(] ?villageTime/)
  },
)

test('capim e arbusto usam o mesmo programa de GPU, só com medidas diferentes', () => {
  const [grass, bush] = [compile(grassMaterial), compile(bushMaterial)]
  expect(grassMaterial.customProgramCacheKey()).toBe(bushMaterial.customProgramCacheKey())
  expect(grass.vertexShader).toBe(bush.vertexShader)
  expect(grass.uniforms.sway?.value).not.toEqual(bush.uniforms.sway?.value)
})
