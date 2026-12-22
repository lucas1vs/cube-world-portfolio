import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { ADVENTURER_ROSTER, type AdventurerGroup } from '../player/roster.ts'
import { confirmLook, NICKNAME_LIMIT, nicknameProblem, type VisitorLook } from '../player/visitorLook.ts'
import styles from './CharacterSelect.module.css'
import { portraits } from './portraits.ts'
import type { StageArea } from './stageArea.ts'

interface CharacterSelectProps {
  look: VisitorLook
  onChange: (look: VisitorLook) => void
  /** Gira o personagem da prévia, em radianos. */
  onTurn: (radians: number) => void
  /** Avisa onde a tela está livre para mostrar o personagem. */
  onStageChange: (stage: StageArea) => void
  onEnter: () => void
  onBack: () => void
}

const GROUPS: readonly { id: AdventurerGroup; label: string }[] = [
  { id: 'male', label: 'Heróis' },
  { id: 'female', label: 'Heroínas' },
]
const TURN_STEP = Math.PI / 4
const RADIANS_PER_PIXEL = 0.012

/** Escolha do aventureiro e do apelido. O personagem é o da própria vila, visto de perto ao lado da placa. */
export function CharacterSelect({ look, onChange, onTurn, onStageChange, onEnter, onBack }: CharacterSelectProps) {
  const [problem, setProblem] = useState<string | null>(null)
  const root = useRef<HTMLFormElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const nickname = useRef<HTMLInputElement>(null)
  const drag = useRef<number | null>(null)
  const selected = ADVENTURER_ROSTER.find(({ id }) => id === look.adventurer)

  // Pela roda de opções, as setas do teclado já trocam de personagem.
  useEffect(() => root.current?.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true }), [])

  useEffect(() => {
    const [area, screen] = [stage.current, root.current]
    if (!area || !screen) return
    const measure = () => {
      const [inner, outer] = [area.getBoundingClientRect(), screen.getBoundingClientRect()]
      onStageChange({ x: inner.x - outer.x, y: inner.y - outer.y, width: inner.width, height: inner.height })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(area)
    observer.observe(screen)
    return () => observer.disconnect()
  }, [onStageChange])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const confirmed = confirmLook(look)
    if (confirmed) {
      onChange(confirmed)
      onEnter()
      return
    }
    setProblem(nicknameProblem(look.nickname))
    nickname.current?.focus()
  }

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = event.clientX
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = ({ clientX }: PointerEvent) => {
    if (drag.current === null) return
    onTurn((clientX - drag.current) * RADIANS_PER_PIXEL)
    drag.current = clientX
  }
  const endDrag = () => {
    drag.current = null
  }

  return (
    <form ref={root} className={styles.screen} aria-labelledby="escolha" noValidate onSubmit={submit}>
      <div className={styles.panel}>
        <h2 id="escolha" className={styles.title}>
          Escolha seu aventureiro
        </h2>
        {GROUPS.map(({ id: group, label }) => (
          <fieldset key={group} className={styles.group}>
            <legend>{label}</legend>
            <div className={styles.options}>
              {ADVENTURER_ROSTER.filter((entry) => entry.group === group).map(({ id, name }) => (
                <label key={id} className={styles.option}>
                  <input
                    type="radio"
                    name="aventureiro"
                    value={id}
                    checked={id === look.adventurer}
                    onChange={() => onChange({ ...look, adventurer: id })}
                  />
                  <img src={portraits[id]} width={160} height={160} alt="" draggable={false} />
                  <span>{name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className={styles.nickname}>
          <label htmlFor="apelido">Seu apelido</label>
          <input
            ref={nickname}
            id="apelido"
            type="text"
            value={look.nickname}
            maxLength={NICKNAME_LIMIT}
            autoComplete="off"
            spellCheck={false}
            aria-required
            aria-invalid={problem !== null}
            aria-describedby="apelido-ajuda"
            onChange={({ target }) => {
              onChange({ ...look, nickname: target.value })
              // O aviso some assim que o apelido passa a valer, sem cobrar quem ainda está digitando.
              if (!nicknameProblem(target.value)) setProblem(null)
            }}
          />
          <p id="apelido-ajuda" className={styles.help} data-problem={problem !== null} role="status">
            {problem ?? `Até ${NICKNAME_LIMIT} caracteres.`}
          </p>
        </div>
        <div className={styles.actions}>
          <button type="submit" className={styles.enter}>
            Entrar na aventura
          </button>
          <button type="button" className={styles.back} onClick={onBack}>
            Voltar
          </button>
        </div>
      </div>
      <div className={styles.preview}>
        <div
          ref={stage}
          className={styles.stage}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
        <div className={styles.caption}>
          <button type="button" aria-label="Girar para a esquerda" onClick={() => onTurn(-TURN_STEP)}>
            <Arrow />
          </button>
          <p>{selected?.name}</p>
          <button type="button" aria-label="Girar para a direita" onClick={() => onTurn(TURN_STEP)}>
            <Arrow />
          </button>
        </div>
      </div>
    </form>
  )
}

/** Seta em blocos. A da direita é espelhada no CSS. */
const Arrow = () => (
  <svg viewBox="0 0 8 8" aria-hidden="true">
    <path d="M5 0h2v8H5V7H4V6H3V5H2V3h1V2h1V1h1z" />
  </svg>
)
