import type { RootState } from '@react-three/fiber'

type SceneState = Pick<RootState, 'gl' | 'scene' | 'invalidate'>

const nothing = () => {}

/**
 * Avisa quando a cena aparece e quando some por perda do contexto da GPU.
 * Devolve a função que encerra o acompanhamento.
 */
export function watchScene({ gl, scene, invalidate }: SceneState, onVisibleChange: (visible: boolean) => void) {
  const canvas = gl.domElement

  // O contexto voltar não basta: a cena só conta como visível depois de desenhar um quadro.
  const drawAndReveal = () => {
    scene.onAfterRender = () => {
      scene.onAfterRender = nothing
      onVisibleChange(true)
    }
    // A vila não se move e o personagem tem sombra própria: basta calcular uma vez a cada contexto.
    gl.shadowMap.needsUpdate = true
    invalidate()
  }
  const hide = (event: Event) => {
    // Sem isto, o navegador não tenta restaurar o contexto.
    event.preventDefault()
    scene.onAfterRender = nothing
    onVisibleChange(false)
  }

  gl.shadowMap.autoUpdate = false
  canvas.addEventListener('webglcontextlost', hide)
  canvas.addEventListener('webglcontextrestored', drawAndReveal)
  drawAndReveal()

  return () => {
    scene.onAfterRender = nothing
    canvas.removeEventListener('webglcontextlost', hide)
    canvas.removeEventListener('webglcontextrestored', drawAndReveal)
  }
}
