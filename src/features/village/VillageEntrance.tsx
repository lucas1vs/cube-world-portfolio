import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../content/profile.ts'
import { ClinicTour } from '../clinic-tour/ClinicTour.tsx'
import { useClinicTour } from '../clinic-tour/useClinicTour.ts'
import { InteractionHints } from '../interaction/InteractionHints.tsx'
import type { NpcId } from '../npcs/models.ts'
import { ControlsPanel } from '../player/ControlsPanel.tsx'
import { canExplore, useExploration } from '../player/useExploration.ts'
import { VillageBackdrop } from './VillageBackdrop.tsx'
import styles from './VillageEntrance.module.css'

const noteId = 'entrada-orientacao'

export function VillageEntrance() {
  const [sceneVisible, setSceneVisible] = useState(false)
  const [hasControls] = useState(canExplore)
  const section = useRef<HTMLElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const { mode, input, captureFailed, capturing, enter, capture, release, leave } = useExploration(backdrop)
  const [nearby, setNearby] = useState<NpcId | null>(null)
  const nurseNearby = nearby === 'nurse'
  const { visit, act, interrupt } = useClinicTour({ mode, nurseNearby, releaseMouse: release, resumeExploring: capture })
  const visiting = visit.place.at !== 'away'
  const talking = visiting && visit.place.at !== 'book'
  const presenting = mode === 'presenting'
  const ready = sceneVisible && hasControls

  const updateScene = useCallback(
    (visible: boolean) => {
      setSceneVisible(visible)
      // Sem a cena não há o que explorar: devolve o mouse e volta para a apresentação.
      if (!visible) {
        interrupt()
        leave()
      }
    },
    [interrupt, leave],
  )

  // A área ocupa a tela inteira durante a exploração e as conversas, então a página volta ao topo dela.
  useEffect(() => {
    if (!presenting) section.current?.scrollIntoView({ block: 'start' })
  }, [presenting, visiting])

  return (
    <section ref={section} className={styles.entrance} data-exploring={!presenting} aria-labelledby="titulo">
      <VillageBackdrop
        ref={backdrop}
        exploration={{ mode: talking ? 'talking' : mode, input }}
        onNearbyChange={setNearby}
        sceneVisible={sceneVisible}
        onSceneVisibleChange={updateScene}
      />
      {presenting ? (
        <div className={styles.sign}>
          <h1 id="titulo" className={styles.title}>
            Cube World <span>Portfolio</span>
          </h1>
          <p className={styles.author}>
            {profile.name}, <span>{profile.role}</span>
          </p>
          <p>
            Uma pequena vila de fantasia onde cada construção representa um dos meus projetos. Na clínica, a enfermeira
            já apresenta o ClinicAgent. Os outros estão no acesso rápido.
          </p>
          <button
            type="button"
            className={styles.enter}
            aria-disabled={!ready}
            aria-describedby={noteId}
            onClick={ready ? enter : undefined}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {ready ? (
                <path d="M3 2h7v2H5v8h5v2H3zm6 3 4 3-4 3V9H6V7h3z" />
              ) : (
                <path d="M4 7V4h1V2h6v2h1v3h1v7H3V7zm2 0h4V4H6zm1 3v2h2v-2z" />
              )}
            </svg>
            Entrar na vila
          </button>
          <p id={noteId} className={styles.note}>
            {entranceNote(sceneVisible, hasControls)}
          </p>
        </div>
      ) : (
        <>
          <h1 id="titulo" className="visually-hidden">
            Cube World Portfolio
          </h1>
          {visiting ? (
            <ClinicTour visit={visit} onAction={act} />
          ) : mode === 'exploring' ? (
            <InteractionHints
              hints={[
                ...(nurseNearby ? [{ key: 'E', label: 'Conversar com a enfermeira' }] : []),
                ...(visit.hasBook ? [{ key: 'L', label: 'Abrir o livro' }] : []),
              ]}
            />
          ) : (
            !capturing && <ControlsPanel captureFailed={captureFailed} onExplore={capture} onLeave={leave} />
          )}
        </>
      )}
    </section>
  )
}

function entranceNote(sceneVisible: boolean, hasControls: boolean) {
  if (!hasControls) return 'Para caminhar pela vila, abra o site em um computador com teclado e mouse.'
  if (!sceneVisible) return 'A caminhada fica disponível quando a vila em 3D aparece.'
  return 'Caminhe pela vila com o teclado e o mouse.'
}
