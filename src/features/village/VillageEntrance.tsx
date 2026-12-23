import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../content/profile.ts'
import { CharacterSelect } from '../character-select/CharacterSelect.tsx'
import type { StageArea } from '../character-select/stageArea.ts'
import { GuidedTour } from '../guided-tour/GuidedTour.tsx'
import { GUIDE_IDS, GUIDES, isSpeaker, SPEAKERS } from '../guided-tour/guides.ts'
import { useGuidedTours } from '../guided-tour/useGuidedTours.ts'
import { InteractionHints } from '../interaction/InteractionHints.tsx'
import type { NpcId } from '../npcs/models.ts'
import { ControlsPanel } from '../player/ControlsPanel.tsx'
import { TouchControls } from '../player/TouchControls.tsx'
import { canExplore, useExploration, type ControlScheme } from '../player/useExploration.ts'
import { INITIAL_LOOK, normalizeNickname } from '../player/visitorLook.ts'
import { supportsWebGL } from './supportsWebGL.ts'
import { VillageBackdrop } from './VillageBackdrop.tsx'
import styles from './VillageEntrance.module.css'

const noteId = 'entrada-orientacao'

export function VillageEntrance() {
  const [sceneVisible, setSceneVisible] = useState(false)
  const [sceneFailed, setSceneFailed] = useState(!supportsWebGL)
  const [hasControls] = useState(canExplore)
  const section = useRef<HTMLElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const enterButton = useRef<HTMLButtonElement>(null)
  const { mode, controls, input, captureFailed, capturing, customize, enter, explore, captureMouse, release, leave } =
    useExploration(backdrop)
  const [look, setLook] = useState(INITIAL_LOOK)
  const [turn, setTurn] = useState(0)
  const [stage, setStage] = useState<StageArea | null>(null)
  const [nearby, setNearby] = useState<NpcId | null>(null)
  const speaker = isSpeaker(nearby) ? nearby : null
  const { visits, active, book, talk, read, act, interrupt } = useGuidedTours({
    mode,
    nearby: speaker,
    releaseMouse: release,
    resumeExploring: explore,
  })
  const visiting = active !== null
  const talking = visiting && visits[active].place.at !== 'book'
  const severalBooks = GUIDE_IDS.filter((id) => visits[id].hasBook).length > 1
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

  const failScene = useCallback(() => {
    setSceneFailed(true)
    updateScene(false)
  }, [updateScene])

  // De volta à entrada, os botões da tela anterior já não existem: o foco segue para o que leva à vila de novo.
  const wasInside = useRef(false)
  useEffect(() => {
    if (presenting && wasInside.current && document.activeElement === document.body)
      enterButton.current?.focus({ preventScroll: true })
    wasInside.current = !presenting
  }, [presenting])

  const exploring = mode === 'exploring'
  // A área ocupa a tela inteira durante a exploração e as conversas, então a página volta ao topo dela.
  // Em telas baixas, a placa de pausa pode ter rolado a página até o botão Explorar.
  useEffect(() => {
    if (!presenting) section.current?.scrollIntoView({ block: 'start' })
  }, [presenting, visiting, exploring])

  return (
    <section ref={section} className={styles.entrance} data-exploring={!presenting} aria-labelledby="titulo">
      <VillageBackdrop
        ref={backdrop}
        exploration={{ mode: talking ? 'talking' : mode, input }}
        visitor={{ look: { ...look, nickname: normalizeNickname(look.nickname) }, turn, stage }}
        onNearbyChange={setNearby}
        sceneVisible={sceneVisible}
        onSceneVisibleChange={updateScene}
        onSceneFail={failScene}
      />
      {presenting ? (
        <div className={styles.sign}>
          <h1 id="titulo" className={styles.title}>
            Lucas World <span>Portfolio</span>
          </h1>
          <p className={styles.author}>
            {profile.name}, <span>{profile.role}</span>
          </p>
          <p>
            Uma pequena vila de fantasia onde cada construção representa um dos meus projetos. Na clínica, a enfermeira
            apresenta o ClinicAgent. No banco, o banqueiro abre as contas do PFM.
          </p>
          <button
            ref={enterButton}
            type="button"
            className={styles.enter}
            aria-disabled={!ready}
            aria-describedby={noteId}
            onClick={ready ? customize : undefined}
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
            {entranceNote({ sceneVisible, sceneFailed, hasControls, controls })}
          </p>
        </div>
      ) : (
        <>
          <h1 id="titulo" className="visually-hidden">
            Lucas World Portfolio
          </h1>
          {mode === 'customizing' ? (
            <CharacterSelect
              look={look}
              onChange={setLook}
              onTurn={(radians) => setTurn((current) => current + radians)}
              onStageChange={setStage}
              onEnter={enter}
              onBack={leave}
            />
          ) : active ? (
            <GuidedTour guide={active} visit={visits[active]} onAction={act} />
          ) : exploring && controls === 'touch' ? (
            <TouchControls
              input={input}
              actions={[
                ...(speaker ? [{ label: 'Conversar', name: SPEAKERS[speaker].invitation, onPress: talk }] : []),
                ...(book
                  ? [
                      {
                        label: 'Abrir livro',
                        name: `Abrir livro do ${GUIDES[book].project}`,
                        detail: severalBooks ? GUIDES[book].project : undefined,
                        onPress: read,
                      },
                    ]
                  : []),
              ]}
              onPause={release}
              onMouse={captureMouse}
            />
          ) : exploring ? (
            <InteractionHints
              hints={[
                ...(speaker ? [{ key: 'E', label: SPEAKERS[speaker].invitation }] : []),
                // Com mais de um livro, o aviso diz qual deles a tecla abre.
                ...(book ? [{ key: 'L', label: severalBooks ? `Abrir o livro do ${GUIDES[book].project}` : 'Abrir o livro' }] : []),
              ]}
            />
          ) : (
            !capturing && (
              <ControlsPanel controls={controls} captureFailed={captureFailed} onExplore={explore} onLeave={leave} />
            )
          )}
        </>
      )}
    </section>
  )
}

interface EntranceState {
  sceneVisible: boolean
  sceneFailed: boolean
  hasControls: boolean
  controls: ControlScheme
}

function entranceNote({ sceneVisible, sceneFailed, hasControls, controls }: EntranceState) {
  if (!hasControls) return 'Para caminhar pela vila, use uma tela de toque ou um computador com teclado e mouse.'
  if (sceneFailed) return 'A vila em 3D não abriu neste navegador. Os projetos, o perfil e o contato estão logo abaixo.'
  if (!sceneVisible) return 'A caminhada fica disponível quando a vila em 3D aparece.'
  if (controls === 'touch') return 'Caminhe pela vila com os controles na tela.'
  return 'Caminhe pela vila com o teclado e o mouse.'
}
