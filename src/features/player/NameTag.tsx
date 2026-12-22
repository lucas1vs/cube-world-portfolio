import { useThree } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

const LABEL = { width: 1024, height: 144, fontSize: 84, outline: 18 } as const
const FONT = `800 ${LABEL.fontSize}px "Rubik Variable", system-ui, sans-serif`
/** Altura da etiqueta no mundo. A largura segue a proporção do desenho. */
const TAG_HEIGHT = 0.44
const GAP = 0.26

/** Desenha o apelido em um canvas próprio, que vira a textura da etiqueta. */
class NameLabel {
  private readonly canvas = document.createElement('canvas')
  readonly texture = new CanvasTexture(this.canvas)

  constructor() {
    this.canvas.width = LABEL.width
    this.canvas.height = LABEL.height
    this.texture.colorSpace = SRGBColorSpace
  }

  write(name: string) {
    const context = this.canvas.getContext('2d')
    if (!context) return
    const [x, y, maxWidth] = [LABEL.width / 2, LABEL.height / 2, LABEL.width - LABEL.outline * 2]
    context.clearRect(0, 0, LABEL.width, LABEL.height)
    context.font = FONT
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.lineJoin = 'round'
    context.lineWidth = LABEL.outline
    context.strokeStyle = '#3a2212'
    context.fillStyle = '#fff4de'
    context.strokeText(name, x, y, maxWidth)
    context.fillText(name, x, y, maxWidth)
    this.texture.needsUpdate = true
  }
}

interface NameTagProps {
  name: string
  /** Topo do personagem, em unidades acima do chão. */
  height: number
}

/** Apelido flutuando sobre o personagem, sempre de frente para a câmera. */
export function NameTag({ name, height }: NameTagProps) {
  const invalidate = useThree((state) => state.invalidate)
  const [label] = useState(() => new NameLabel())

  useEffect(() => {
    let current = true
    const write = () => {
      if (!current) return
      label.write(name)
      invalidate()
    }
    write()
    // Letras acentuadas podem estar em outro arquivo da fonte, que só carrega quando alguém pede.
    document.fonts.load(FONT, name).then(write, () => {})
    return () => {
      current = false
    }
  }, [label, name, invalidate])
  useEffect(() => () => label.texture.dispose(), [label])

  return (
    <sprite position-y={height + GAP} scale={[(TAG_HEIGHT * LABEL.width) / LABEL.height, TAG_HEIGHT, 1]}>
      <spriteMaterial map={label.texture} depthWrite={false} fog={false} />
    </sprite>
  )
}
