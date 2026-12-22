import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../content/profile.ts'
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
  const { mode, input, captureFailed, enter, capture, leave } = useExploration(backdrop)
  const presenting = mode === 'presenting'
  const ready = sceneVisible && hasControls

  const updateScene = useCallback(
    (visible: boolean) => {
      setSceneVisible(visible)
      // Sem a cena não há o que explorar: devolve o mouse e volta para a apresentação.
      if (!visible) leave()
    },
    [leave],
  )

  // A área cresce até ocupar a tela, então a página volta ao topo dela.
  useEffect(() => {
    if (!presenting) section.current?.scrollIntoView({ block: 'start' })
  }, [presenting])

  return (
    <section ref={section} className={styles.entrance} data-exploring={!presenting} aria-labelledby="titulo">
      <VillageBackdrop
        ref={backdrop}
        exploration={{ mode, input }}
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
            Uma pequena vila de fantasia onde cada construção vai apresentar um dos meus projetos. Enquanto ela é
            construída, tudo já está no acesso rápido.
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
          {mode === 'paused' && <ControlsPanel captureFailed={captureFailed} onExplore={capture} onLeave={leave} />}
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
