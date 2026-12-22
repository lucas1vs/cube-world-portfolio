import { CircleGeometry, MeshBasicMaterial } from 'three'

const geometry = new CircleGeometry(0.62, 16)
const material = new MeshBasicMaterial({ color: 0x1f3d1a, transparent: true, opacity: 0.32, depthWrite: false })

/** A sombra da vila é calculada uma vez; esta acompanha cada personagem quase de graça. */
export const BlobShadow = () => <mesh geometry={geometry} material={material} position-y={0.03} rotation-x={-Math.PI / 2} />
