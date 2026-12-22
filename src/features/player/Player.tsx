import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { Material } from 'three'
import type { Vec3 } from '../village/voxel/quads.ts'
import { Adventurer } from './Adventurer.tsx'
import type { AdventurerId } from './adventurers.ts'
import { CameraRig } from './cameraRig.ts'
import { createPlayer, playerSpeed, stepPlayer } from './movement.ts'
import { createOrbit, orbitPosition, rotateOrbit, stepOrbit, viewYaw, zoomOrbit } from './orbitCamera.ts'
import type { Exploration } from './useExploration.ts'
import type { WalkableWorld } from './walkableWorld.ts'

interface PlayerProps {
  exploration: Exploration
  world: WalkableWorld
  spawn: { at: readonly [x: number, z: number]; heading: number }
  adventurer: AdventurerId
  material: Material
  fov: number
  /** Avisa a cada quadro onde o visitante está, para ninguém andar por cima dele. */
  onMove: (x: number, z: number) => void
}

/** Limite por quadro da câmera: depois de uma pausa, ela não dá um salto. */
const MAX_CAMERA_DELTA = 0.1

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Coordena entrada, movimento e câmera em um único ponto do quadro, sem estado do React. */
export function Player({ exploration, world, spawn, adventurer, material, fov, onMove }: PlayerProps) {
  const { mode, input } = exploration
  const get = useThree((state) => state.get)
  const [arrival] = useState(() => createPlayer(spawn.at, spawn.heading, world))
  const player = useRef(arrival)
  const orbit = useRef(createOrbit(arrival, spawn.heading))
  const rig = useRef(new CameraRig())
  const presenting = mode === 'presenting'

  useEffect(() => {
    const { camera, invalidate } = get()
    player.current = createPlayer(spawn.at, spawn.heading, world)
    orbit.current = createOrbit(player.current, spawn.heading)
    onMove(player.current.x, player.current.z)
    if (!presenting) rig.current.begin(camera, prefersReducedMotion())
    invalidate()
  }, [presenting, get, spawn, world, onMove])

  // A cena é desenhada sob demanda: cada mudança de modo pede o primeiro quadro.
  useEffect(() => get().invalidate(), [mode, get])

  useFrame(({ camera, size, invalidate }, delta) => {
    if (presenting) return
    const look = input.takeLook()
    rotateOrbit(orbit.current, look.x, look.y)
    zoomOrbit(orbit.current, look.scroll)
    stepPlayer(player.current, input.intent, viewYaw(orbit.current), delta, world)
    onMove(player.current.x, player.current.z)

    const cameraDelta = Math.min(delta, MAX_CAMERA_DELTA)
    const before = orbitPosition(orbit.current)
    stepOrbit(orbit.current, player.current, cameraDelta, world)
    const after = orbitPosition(orbit.current)
    rig.current.apply(camera, orbit.current, fov, size, cameraDelta)

    // Em pausa, para de desenhar assim que tudo se acomoda.
    const settled = playerSpeed(player.current) < 0.01 && rig.current.arrived && isSamePlace(before, after)
    if (mode === 'exploring' || !settled) invalidate()
    // Prioridade negativa: roda antes do modelo, que assim nunca mostra a posição do quadro anterior.
  }, -1)

  return <Adventurer id={adventurer} player={player} material={material} />
}

const isSamePlace = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.0005
