import { AdventurerSlots } from '../features/character-select/AdventurerSlots.tsx'
import { AboutSection } from '../features/quick-access/AboutSection.tsx'
import { ContactSection } from '../features/quick-access/ContactSection.tsx'
import { ProjectsSection } from '../features/quick-access/ProjectsSection.tsx'
import { QuickAccessNav } from '../features/quick-access/QuickAccessNav.tsx'
import { VillageEntrance } from '../features/village/VillageEntrance.tsx'
import styles from './App.module.css'

export function App() {
  return (
    <>
      <a className={styles.skip} href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className={styles.header}>
        <QuickAccessNav />
      </header>
      <main id="conteudo" tabIndex={-1}>
        <VillageEntrance />
        <AdventurerSlots />
        <ProjectsSection />
        <AboutSection />
        <ContactSection />
      </main>
      <footer className={styles.footer}>
        Projeto pessoal com arte original, sem vínculo com o jogo Cube World.
      </footer>
    </>
  )
}
