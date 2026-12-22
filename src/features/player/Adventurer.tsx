import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode, type RefObject } from 'react'
import type { Group, Material, Mesh } from 'three'
import { adventurerParts } from './adventurers.ts'
import { BlobShadow } from './BlobShadow.tsx'
import { ADVENTURER_PARTS, type AdventurerPart } from './models/parts.ts'
import { playerSpeed, PLAYER, type PlayerState } from './movement.ts'
import type { AdventurerId } from './roster.ts'

interface AdventurerProps {
  id: AdventurerId
  /** Estado lido a cada quadro. O modelo só o representa, nunca o altera. */
  player: RefObject<PlayerState>
  material: Material
  /** Respira parado, para a prévia da escolha não parecer uma estátua. */
  breathing: boolean
  /** O que acompanha o personagem, como o apelido. */
  children?: ReactNode
}

/** Passos completos por unidade andada. */
const STRIDE = 1.9

/** Representação visual do personagem: modelo, passada e sombra. */
export function Adventurer({ id, player, material, breathing, children }: AdventurerProps) {
  const parts = adventurerParts(id)
  const root = useRef<Group>(null)
  const meshes = useRef<Partial<Record<AdventurerPart, Mesh | null>>>({})
  const stride = useRef(0)
  const breath = useRef(0)

  useFrame((_, delta) => {
    const { x, y, z, heading } = player.current
    root.current?.position.set(x, y, z)
    root.current?.rotation.set(0, heading, 0)

    const speed = playerSpeed(player.current)
    const effort = Math.min(1, speed / PLAYER.speed)
    stride.current += speed * STRIDE * Math.min(delta, 0.1)
    const swing = Math.sin(stride.current) * effort
    const { body, leftHand, rightHand, leftFoot, rightFoot } = meshes.current
    const place = (part: AdventurerPart, mesh: Mesh | null | undefined, up: number, forward: number) => {
      const [homeX, homeY, homeZ] = parts[part].position
      mesh?.position.set(homeX, homeY + up, homeZ - forward)
    }
    breath.current = breathing ? breath.current + Math.min(delta, 0.1) : 0
    const lift = (1 - Math.cos(breath.current * 2.1)) * 0.012
    place('body', body, Math.abs(swing) * 0.07 + lift, 0)
    place('leftFoot', leftFoot, Math.max(0, Math.cos(stride.current)) * effort * 0.16, swing * 0.26)
    place('rightFoot', rightFoot, Math.max(0, -Math.cos(stride.current)) * effort * 0.16, -swing * 0.26)
    place('leftHand', leftHand, lift * 1.4, -swing * 0.16)
    place('rightHand', rightHand, lift * 1.4, swing * 0.16)
  })

  return (
    <group ref={root} name="player">
      {ADVENTURER_PARTS.map((name) => (
        <mesh
          key={name}
          ref={(mesh) => {
            meshes.current[name] = mesh
          }}
          geometry={parts[name].geometry}
          material={material}
          position={parts[name].position}
          receiveShadow
        />
      ))}
      <BlobShadow />
      {children}
    </group>
  )
}
