import { PerspectiveCamera, Quaternion, Vector3, type Camera } from 'three'
import { orbitPosition, viewPitch, viewYaw, type OrbitState } from './orbitCamera.ts'

const ENTRY_SECONDS = 1.3
const UP = new Vector3(0, 1, 0)

/** Aplica a órbita à câmera e faz a passagem suave a partir do enquadramento anterior. */
export class CameraRig {
  private readonly from = { position: new Vector3(), rotation: new Quaternion(), fov: 0, shiftX: 0, shiftY: 0 }
  private readonly target = new Vector3()
  private progress = 1

  get arrived() {
    return this.progress === 1
  }

  /** Guarda o enquadramento atual como ponto de partida. Com `instant`, a câmera vai direto ao personagem. */
  begin(camera: Camera, instant: boolean) {
    this.from.position.copy(camera.position)
    this.from.rotation.copy(camera.quaternion)
    if (camera instanceof PerspectiveCamera) {
      this.from.fov = camera.fov
      this.from.shiftX = camera.view?.offsetX ?? 0
      this.from.shiftY = camera.view?.offsetY ?? 0
    }
    this.progress = instant ? 1 : 0
  }

  apply(camera: Camera, orbit: OrbitState, fov: number, size: { width: number; height: number }, dt: number) {
    this.progress = Math.min(1, this.progress + dt / ENTRY_SECONDS)
    const t = this.progress * this.progress * (3 - 2 * this.progress)

    camera.position.set(...orbitPosition(orbit))
    const [yaw, pitch] = [viewYaw(orbit), viewPitch(orbit)]
    // `lookAt` falha se a câmera encostar no ponto observado, então a direção vem dos ângulos.
    this.target.set(
      camera.position.x - Math.sin(yaw) * Math.cos(pitch),
      camera.position.y - Math.sin(pitch),
      camera.position.z - Math.cos(yaw) * Math.cos(pitch),
    )
    camera.up.copy(UP)
    camera.lookAt(this.target)
    if (t < 1) {
      camera.position.lerpVectors(this.from.position, camera.position, t)
      camera.quaternion.slerp(this.from.rotation, 1 - t)
    }

    if (!(camera instanceof PerspectiveCamera)) return
    const { width, height } = size
    if (t < 1) {
      camera.fov = this.from.fov + (fov - this.from.fov) * t
      camera.setViewOffset(width, height, this.from.shiftX * (1 - t), this.from.shiftY * (1 - t), width, height)
    } else if (camera.fov !== fov || camera.view?.enabled) {
      camera.fov = fov
      camera.clearViewOffset()
    }
  }
}
