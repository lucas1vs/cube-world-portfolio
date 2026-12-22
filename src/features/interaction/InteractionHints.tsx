import styles from './InteractionHints.module.css'

export interface InteractionHint {
  key: string
  label: string
}

/** Teclas que fazem algo agora, mostradas sobre a vila durante a exploração. */
export function InteractionHints({ hints }: { hints: readonly InteractionHint[] }) {
  return (
    <div className={styles.hints} role="status">
      {hints.map(({ key, label }) => (
        <p key={key} className={styles.hint}>
          <kbd>{key}</kbd> {label}
        </p>
      ))}
    </div>
  )
}
