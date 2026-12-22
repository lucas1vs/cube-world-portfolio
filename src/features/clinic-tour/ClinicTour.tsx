import { bookTitle, chapters } from '../../content/clinicagent/book.ts'
import { Book } from '../book/Book.tsx'
import { DialogueBox } from '../dialogue/DialogueBox.tsx'
import { currentSpeech } from './conversation.ts'
import nursePortrait from './nurse-portrait.svg'
import type { VisitAction, VisitState } from './visit.ts'

interface ClinicTourProps {
  visit: VisitState
  onAction: (action: VisitAction) => void
}

/** Mostra a conversa ou o livro, nunca os dois. */
export function ClinicTour({ visit, onAction }: ClinicTourProps) {
  const leave = () => onAction({ type: 'leave' })

  if (visit.place.at === 'book')
    return (
      <Book
        title={bookTitle}
        chapters={chapters}
        current={visit.chapter}
        onTurnTo={(chapter) => onAction({ type: 'turnTo', chapter })}
        onClose={leave}
      />
    )

  const speech = currentSpeech(visit)
  if (!speech) return null
  return (
    <DialogueBox
      speaker="Enfermeira"
      portrait={nursePortrait}
      line={speech}
      onChoose={(index) => {
        const choice = speech.choices[index]
        if (choice) onAction(choice.action)
      }}
      onAdvance={() => onAction({ type: 'advance' })}
      onClose={leave}
    />
  )
}
