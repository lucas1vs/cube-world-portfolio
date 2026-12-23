import { Component, lazy, Suspense, type ReactNode, type Ref } from 'react'
import type { NpcId } from '../npcs/models.ts'
import type { Exploration } from '../player/useExploration.ts'
import type { Visitor } from './scene/VillageScene.tsx'
import { supportsWebGL } from './supportsWebGL.ts'
import villageEntrance from './village-entrance.svg'
import styles from './VillageBackdrop.module.css'

const VillageCanvas = lazy(() => import('./scene/VillageCanvas.tsx'))

interface VillageBackdropProps {
  /** Elemento que captura o mouse durante a exploração. */
  ref?: Ref<HTMLDivElement>
  exploration: Exploration
  visitor: Visitor
  onNearbyChange: (id: NpcId | null) => void
  /** Se a cena 3D está na tela. Enquanto não está, quem aparece é a ilustração. */
  sceneVisible: boolean
  onSceneVisibleChange: (visible: boolean) => void
  /** A cena não abriu e não vai abrir: fica a ilustração. */
  onSceneFail: () => void
}

/** Vila em 3D. A ilustração aparece enquanto ela carrega e continua no lugar se o 3D não funcionar. */
export function VillageBackdrop({
  ref,
  exploration,
  visitor,
  onNearbyChange,
  sceneVisible,
  onSceneVisibleChange,
  onSceneFail,
}: VillageBackdropProps) {
  return (
    <div
      ref={ref}
      className={styles.backdrop}
      data-exploring={exploration.mode !== 'presenting'}
      role="img"
      aria-label="Cena em blocos da entrada da vila: uma estrada de terra passa por um portal de madeira e leva a uma clínica, um banco e a obra de uma academia, cercados por floresta."
    >
      <img className={styles.illustration} src={villageEntrance} width={1600} height={900} alt="" />
      {supportsWebGL && (
        <SceneBoundary onFail={onSceneFail}>
          <Suspense fallback={null}>
            <div className={styles.canvas} data-ready={sceneVisible}>
              <VillageCanvas
                exploration={exploration}
                visitor={visitor}
                onNearbyChange={onNearbyChange}
                onVisibleChange={onSceneVisibleChange}
              />
            </div>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}

/** Se o 3D falhar, retira só a cena: a ilustração e o resto da página continuam funcionando. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override componentDidCatch() {
    this.props.onFail()
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}
