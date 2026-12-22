import { Component, lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import villageEntrance from './village-entrance.svg'
import styles from './VillageBackdrop.module.css'

const VillageCanvas = lazy(() => import('./scene/VillageCanvas.tsx'))
const supportsWebGL = 'WebGL2RenderingContext' in window

/** Vila em 3D. A ilustração aparece enquanto ela carrega e continua no lugar se o 3D não funcionar. */
export function VillageBackdrop() {
  const [ready, setReady] = useState(false)
  const showScene = useCallback(() => setReady(true), [])

  return (
    <div
      className={styles.backdrop}
      role="img"
      aria-label="Cena em blocos da entrada da vila: uma estrada de terra passa por um portal de madeira e leva a uma clínica, um banco e uma academia, cercados por floresta."
    >
      <img className={styles.illustration} src={villageEntrance} width={1600} height={900} alt="" />
      {supportsWebGL && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <div className={styles.canvas} data-ready={ready}>
              <VillageCanvas onReady={showScene} />
            </div>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}

/** Se o 3D falhar, retira só a cena: a ilustração e o resto da página continuam funcionando. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    return this.state.failed ? null : this.props.children
  }
}
