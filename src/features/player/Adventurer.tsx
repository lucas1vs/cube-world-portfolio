import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type RefObject } from 'react'
import type { Group, Material, Mesh } from 'three'
import { ADVENTURERS, type AdventurerId, type AdventurerPart } from './adventurers.ts'
import { playerSpeed, PLAYER, type PlayerState } from './movement.ts'

interface AdventurerProps {
  id: AdventurerId
  /** Estado lido a cada quadro. O modelo só o representa, nunca o altera. */
  player: RefObject<PlayerState>
  material: Material
}

/** Passos completos por unidade andada. */
const STRIDE = 1.9
const SHADOW_COLOR = 0x1f3d1a

/** Representação visual do personagem: modelo, passada e sombra. */
export function Adventurer({ id, player, material }: AdventurerProps) {
  const parts = useMemo(() => ADVENTURERS[id](), [id])
  const root = useRef<Group>(null)
  const meshes = useRef<Partial<Record<AdventurerPart, Mesh | null>>>({})
  const stride = useRef(0)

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
    place('body', body, Math.abs(swing) * 0.07, 0)
    place('leftFoot', leftFoot, Math.max(0, Math.cos(stride.current)) * effort * 0.16, swing * 0.26)
    place('rightFoot', rightFoot, Math.max(0, -Math.cos(stride.current)) * effort * 0.16, -swing * 0.26)
    place('leftHand', leftHand, 0, -swing * 0.16)
    place('rightHand', rightHand, 0, swing * 0.16)
  })

  return (
    <group ref={root} name="player">
      {(Object.keys(parts) as AdventurerPart[]).map((name) => (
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
      {/* A sombra da vila é calculada uma vez; esta acompanha o personagem quase de graça. */}
      <mesh position-y={0.03} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.62, 16]} />
        <meshBasicMaterial color={SHADOW_COLOR} transparent opacity={0.32} depthWrite={false} />
      </mesh>
    </group>
  )
}
