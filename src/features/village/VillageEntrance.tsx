import { useCallback, useEffect, useRef, useState } from 'react'
import { profile } from '../../content/profile.ts'
import { CharacterSelect } from '../character-select/CharacterSelect.tsx'
import type { StageArea } from '../character-select/stageArea.ts'
import { GuidedTour } from '../guided-tour/GuidedTour.tsx'
import { GUIDE_IDS, GUIDES, isSpeaker, SPEAKERS } from '../guided-tour/guides.ts'
import { useGuidedTours } from '../guided-tour/useGuidedTours.ts'
import type { NpcId } from '../npcs/models.ts'
import { ControlsPanel } from '../player/ControlsPanel.tsx'
import { DesktopControls } from '../player/DesktopControls.tsx'
import { TouchControls } from '../player/TouchControls.tsx'
import { canExplore, useExploration, type ControlScheme } from '../player/useExploration.ts'
import { useFullscreen } from '../player/useFullscreen.ts'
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
  const enterButton = useRef<HTMLButtonElement>(null)
  const { mode, controls, input, customize, enter, explore, release, leave } = useExploration(section)
  const fullscreen = useFullscreen()
  const [look, setLook] = useState(INITIAL_LOOK)
  const [turn, setTurn] = useState(0)
  const [stage, setStage] = useState<StageArea | null>(null)
  const [nearby, setNearby] = useState<NpcId | null>(null)
  const speaker = isSpeaker(nearby) ? nearby : null
  const { visits, active, book, talk, read, act, interrupt } = useGuidedTours({
    mode,
    nearby: speaker,
    pauseExploring: release,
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
      // Sem a cena não há o que explorar: solta os controles e volta para a apresentação.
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

  // Sem isto, o espaço rola a página e tira a vila da vista. Os botões e o texto do livro continuam com ele.
  useEffect(() => {
    if (presenting) return
    const holdPage = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || !(event.target instanceof Element)) return
      const { target } = event
      // Em pausa, dá para ler o resto da página, e ali o espaço rola como sempre.
      const reading = !exploring && !visiting && (section.current?.getBoundingClientRect().bottom ?? 0) < window.innerHeight / 2
      if (!reading && !target.closest('button, input, [role="dialog"] article')) event.preventDefault()
    }
    window.addEventListener('keydown', holdPage)
    return () => window.removeEventListener('keydown', holdPage)
  }, [presenting, exploring, visiting])

  // Em celulares, a tela cheia não tem F11 nem um botão de saída à vista: lá a vila continua na página.
  const enterVillage = () => {
    if (controls === 'desktop') fullscreen.open()
    customize()
  }
  const startExploring = () => {
    if (controls === 'desktop') fullscreen.restore()
    explore()
  }

  return (
    <section ref={section} className={styles.entrance} data-exploring={!presenting} aria-labelledby="titulo">
      <VillageBackdrop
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
            onClick={ready ? enterVillage : undefined}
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
              onMouse={explore}
            />
          ) : exploring ? (
            <DesktopControls
              input={input}
              actions={[
                ...(speaker ? [{ shortcut: 'E', label: SPEAKERS[speaker].invitation, onPress: talk }] : []),
                // Com mais de um livro, o aviso diz qual deles a tecla abre.
                ...(book
                  ? [
                      {
                        shortcut: 'L',
                        label: severalBooks ? `Abrir o livro do ${GUIDES[book].project}` : 'Abrir o livro',
                        onPress: read,
                      },
                    ]
                  : []),
              ]}
              onPause={release}
              onTouch={explore}
            />
          ) : (
            <ControlsPanel
              controls={controls}
              fullscreen={fullscreen.active}
              onExplore={startExploring}
              onLeave={leave}
            />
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
