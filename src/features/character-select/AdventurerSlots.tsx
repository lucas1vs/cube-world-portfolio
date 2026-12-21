import bow from './adventurer-bow.svg'
import staff from './adventurer-staff.svg'
import sword from './adventurer-sword.svg'
import styles from './AdventurerSlots.module.css'

const slots = [sword, staff, bow]

/** Espaço reservado: mostra só silhuetas até a seleção de personagem existir. */
export function AdventurerSlots() {
  return (
    <section className={styles.section} aria-labelledby="aventureiros">
      <div className={styles.text}>
        <h2 id="aventureiros">Escolha seu aventureiro</h2>
        <p>Em breve, você vai escolher um personagem e um nome antes de entrar na vila.</p>
      </div>
      <ul className={styles.slots}>
        {slots.map((silhouette, index) => (
          <li key={silhouette} className={styles.slot}>
            <img src={silhouette} width={240} height={300} alt="" />
            <span className={styles.label}>
              <span className="visually-hidden">Aventureiro {index + 1}: </span>
              em breve
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
