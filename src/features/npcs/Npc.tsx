import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { BufferGeometry, Group, Material, Object3D } from 'three'
import { CHARACTER_VOXEL } from '../player/characterPart.ts'
import { BlobShadow } from '../player/BlobShadow.tsx'
import type { NpcState } from './behavior.ts'
import { HIP, NPC_PARTS, type NpcModel, type NpcPart } from './modelParts.ts'
import { NPC_MODELS, type NpcId } from './models.ts'
import { createPose, poseNpc, type Joint } from './pose.ts'

interface NpcProps {
  id: NpcId
  /** Estado lido a cada quadro. O modelo só o representa, nunca o altera. */
  state: NpcState
  material: Material
}

const HIP_HEIGHT = HIP * CHARACTER_VOXEL
const isFoot = (name: NpcPart) => name === 'leftFoot' || name === 'rightFoot'

/** Representação visual de um morador: modelo, pose e sombra. */
export function Npc({ id, state, material }: NpcProps) {
  const model = useMemo((): NpcModel => NPC_MODELS[id](), [id])
  const root = useRef<Group>(null)
  const torso = useRef<Group>(null)
  const parts = useRef<Partial<Record<NpcPart, Object3D | null>>>({})
  const cargo = useRef<Object3D>(null)
  const pose = useRef(createPose())

  useFrame(() => {
    root.current?.position.set(state.x, state.y, state.z)
    root.current?.rotation.set(0, state.heading, 0)
    poseNpc(pose.current, state)
    if (torso.current) bend(torso.current, pose.current.torso, 0, HIP_HEIGHT, 0)
    if (cargo.current) cargo.current.visible = state.carrying
    for (const name of NPC_PARTS) {
      const part = parts.current[name]
      if (!part || name === 'body') continue
      const [x, y, z] = model[name].position
      bend(part, pose.current[name], x, isFoot(name) ? y : y - HIP_HEIGHT, z)
    }
  })

  const part = (name: NpcPart) => {
    const { geometry, position } = model[name]
    return (
      <Part
        key={name}
        geometry={geometry}
        material={material}
        position={[position[0], isFoot(name) ? position[1] : position[1] - HIP_HEIGHT, position[2]]}
        attach={(mesh) => {
          parts.current[name] = mesh
        }}
      />
    )
  }
  return (
    <group ref={root} name={id}>
      <group ref={torso}>
        {NPC_PARTS.filter((name) => !isFoot(name)).map(part)}
        {model.cargo && (
          <Part
            geometry={model.cargo.geometry}
            material={material}
            position={[model.cargo.position[0], model.cargo.position[1] - HIP_HEIGHT, model.cargo.position[2]]}
            attach={(mesh) => {
              cargo.current = mesh
            }}
          />
        )}
      </group>
      {NPC_PARTS.filter(isFoot).map(part)}
      <BlobShadow />
    </group>
  )
}

interface PartProps {
  geometry: BufferGeometry
  material: Material
  position: [number, number, number]
  attach: (mesh: Object3D | null) => void
}

const Part = ({ geometry, material, position, attach }: PartProps) => (
  <mesh ref={attach} geometry={geometry} material={material} position={position} receiveShadow />
)

function bend(object: Object3D, { x, y, z, pitch, yaw, roll }: Joint, homeX: number, homeY: number, homeZ: number) {
  object.position.set(homeX + x, homeY + y, homeZ + z)
  object.rotation.set(pitch, yaw, roll)
}
