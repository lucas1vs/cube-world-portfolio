import { profile } from '../../content/profile.ts'
import villageEntrance from './village-entrance.svg'
import styles from './VillageEntrance.module.css'

const noteId = 'entrada-indisponivel'

export function VillageEntrance() {
  return (
    <section className={styles.entrance} aria-labelledby="titulo">
      <img
        className={styles.scene}
        src={villageEntrance}
        width={1600}
        height={900}
        alt="Ilustração em blocos da entrada da vila: uma estrada de terra passa por um portal de madeira e leva a uma clínica, um banco e uma academia, cercados por floresta."
      />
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
        <button type="button" className={styles.enter} aria-disabled="true" aria-describedby={noteId}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 7V4h1V2h6v2h1v3h1v7H3V7zm2 0h4V4H6zm1 3v2h2v-2z" />
          </svg>
          Entrar na vila
        </button>
        <p id={noteId} className={styles.note}>
          A exploração em 3D chega em uma próxima etapa.
        </p>
      </div>
    </section>
  )
}
