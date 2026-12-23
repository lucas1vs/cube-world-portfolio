import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import type { Material } from 'three'
import { prefersReducedMotion } from '../../shared/prefersReducedMotion.ts'
import type { Vec3 } from '../village/voxel/quads.ts'
import { Adventurer } from './Adventurer.tsx'
import { adventurerHeight } from './adventurers.ts'
import { CameraRig } from './cameraRig.ts'
import { angleBetween, damping } from './math.ts'
import { createPlayer, playerSpeed, PLAYER, stepPlayer, supportHeight } from './movement.ts'
import { NameTag } from './NameTag.tsx'
import { createOrbit, orbitPosition, rotateOrbit, stepOrbit, viewYaw, zoomOrbit } from './orbitCamera.ts'
import type { Exploration } from './useExploration.ts'
import type { VisitorLook } from './visitorLook.ts'
import type { WalkableWorld } from './walkableWorld.ts'

interface PlayerProps {
  exploration: Exploration
  world: WalkableWorld
  spawn: { at: readonly [x: number, z: number]; heading: number }
  look: VisitorLook
  /** Para onde ele olha durante a escolha do aventureiro. */
  previewHeading: number
  material: Material
  fov: number
  /** Avisa a cada quadro onde o visitante está, para ninguém andar por cima dele. */
  onMove: (x: number, z: number) => void
}

/** Limite por quadro da câmera: depois de uma pausa, ela não dá um salto. */
const MAX_CAMERA_DELTA = 0.1
/** Pulinho de quem acabou de ser escolhido. */
const HOP = { seconds: 0.32, height: 0.3 } as const
const FACING_TOLERANCE = 0.01

/** Coordena entrada, movimento e câmera em um único ponto do quadro, sem estado do React. */
export function Player({ exploration, world, spawn, look, previewHeading, material, fov, onMove }: PlayerProps) {
  const { mode, input } = exploration
  const get = useThree((state) => state.get)
  const [arrival] = useState(() => createPlayer(spawn.at, spawn.heading, world))
  const player = useRef(arrival)
  const orbit = useRef(createOrbit(arrival, spawn.heading))
  const rig = useRef(new CameraRig())
  const customizing = mode === 'customizing'
  /** Antes de entrar na vila, o personagem espera no ponto de chegada e outra câmera o enquadra. */
  const waiting = mode === 'presenting' || customizing
  const shown = useRef(look.adventurer)
  const hop = useRef(1)
  const arriving = useRef(false)

  useEffect(() => {
    const { camera, invalidate } = get()
    // Quem vem da escolha estava de frente para a câmera e ainda vai se virar para a vila.
    arriving.current = !waiting
    const heading = waiting ? spawn.heading : player.current.heading
    player.current = createPlayer(spawn.at, heading, world)
    orbit.current = createOrbit(player.current, spawn.heading)
    onMove(player.current.x, player.current.z)
    if (!waiting) rig.current.begin(camera, prefersReducedMotion())
    invalidate()
  }, [waiting, get, spawn, world, onMove])

  // A cena é desenhada sob demanda: cada mudança de modo pede o primeiro quadro.
  useEffect(() => get().invalidate(), [mode, get])

  useFrame(({ camera, size, invalidate }, delta) => {
    /** Vira o corpo aos poucos para `heading`. Devolve se já chegou. */
    const face = (heading: number) => {
      const turn = angleBetween(player.current.heading, heading)
      player.current.heading += turn * (prefersReducedMotion() ? 1 : damping(PLAYER.turning, delta))
      return Math.abs(turn) < FACING_TOLERANCE
    }
    if (waiting) {
      if (shown.current !== look.adventurer) {
        shown.current = look.adventurer
        hop.current = prefersReducedMotion() ? 1 : 0
      }
      hop.current = Math.min(1, hop.current + delta / HOP.seconds)
      player.current.y = supportHeight(player.current.x, player.current.z, world) + Math.sin(hop.current * Math.PI) * HOP.height
      const facing = face(customizing ? previewHeading : spawn.heading)
      if (!facing || hop.current < 1) invalidate()
      return
    }
    const { intent } = input
    if (arriving.current) arriving.current = intent.forward === 0 && intent.right === 0 && !face(spawn.heading)

    const mouse = input.takeLook()
    rotateOrbit(orbit.current, mouse.x, mouse.y)
    zoomOrbit(orbit.current, mouse.scroll)
    stepPlayer(player.current, intent, viewYaw(orbit.current), delta, world)
    onMove(player.current.x, player.current.z)

    const cameraDelta = Math.min(delta, MAX_CAMERA_DELTA)
    const before = orbitPosition(orbit.current)
    stepOrbit(orbit.current, player.current, cameraDelta, world)
    const after = orbitPosition(orbit.current)
    rig.current.apply(camera, orbit.current, fov, size, cameraDelta)

    // Em pausa, para de desenhar assim que tudo se acomoda.
    const settled = playerSpeed(player.current) < 0.01 && rig.current.arrived && !arriving.current && isSamePlace(before, after)
    if (mode === 'exploring' || !settled) invalidate()
    // Prioridade negativa: roda antes do modelo, que assim nunca mostra a posição do quadro anterior.
  }, -1)

  return (
    <Adventurer id={look.adventurer} player={player} material={material} breathing={customizing && !prefersReducedMotion()}>
      {mode !== 'presenting' && <NameTag name={look.nickname} height={adventurerHeight(look.adventurer)} />}
    </Adventurer>
  )
}

const isSamePlace = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.0005
