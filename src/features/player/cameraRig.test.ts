import { PerspectiveCamera, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { CameraRig } from './cameraRig.ts'
import { createOrbit } from './orbitCamera.ts'

const SIZE = { width: 1600, height: 900 }
const orbit = createOrbit({ x: 0, y: 0, z: 0 }, Math.PI / 2)

function presentationCamera() {
  const camera = new PerspectiveCamera(80, 16 / 9)
  camera.position.set(0, 4, 20)
  camera.setViewOffset(1600, 900, -300, 160, 1600, 900)
  return camera
}

const viewDirection = (camera: PerspectiveCamera) => camera.getWorldDirection(new Vector3())

test('sai do enquadramento de apresentação e chega à órbita sem saltos de posição, direção ou lente', () => {
  const camera = presentationCamera()
  const rig = new CameraRig()
  rig.begin(camera, false)
  const previous = { position: camera.position.clone(), direction: viewDirection(camera), fov: camera.fov }
  for (let i = 0; i < 90; i++) {
    rig.apply(camera, orbit, 63, SIZE, 1 / 60)
    expect(camera.position.distanceTo(previous.position)).toBeLessThan(0.6)
    expect(viewDirection(camera).angleTo(previous.direction)).toBeLessThan(0.05)
    expect(Math.abs(camera.fov - previous.fov)).toBeLessThan(0.5)
    previous.position.copy(camera.position)
    previous.direction.copy(viewDirection(camera))
    previous.fov = camera.fov
  }
  expect(rig.arrived).toBe(true)
  expect(camera.fov).toBe(63)
  expect(camera.view?.enabled).toBe(false)
  // Atrás do personagem, que olha para -x.
  expect(camera.position.x).toBeGreaterThan(5)
  expect(viewDirection(camera).x).toBeLessThan(-0.9)
})

test('com movimento reduzido, vai direto ao personagem', () => {
  const camera = presentationCamera()
  const rig = new CameraRig()
  rig.begin(camera, true)
  rig.apply(camera, orbit, 63, SIZE, 1 / 60)
  expect(rig.arrived).toBe(true)
  expect(camera.position.x).toBeGreaterThan(5)
})
