import { Book } from '../book/Book.tsx'
import { DialogueBox } from '../dialogue/DialogueBox.tsx'
import { currentSpeech } from './conversation.ts'
import { GUIDES, isGuide, SPEAKERS, type SpeakerId } from './guides.ts'
import type { VisitAction, VisitState } from './visit.ts'

interface GuidedTourProps {
  guide: SpeakerId
  visit: VisitState
  onAction: (action: VisitAction) => void
}

/** Mostra a conversa ou o livro, nunca os dois. */
export function GuidedTour({ guide, visit, onAction }: GuidedTourProps) {
  const { name, portrait, content } = SPEAKERS[guide]
  const leave = () => onAction({ type: 'leave' })

  if (visit.place.at === 'book' && isGuide(guide)) {
    const { cover, content: tour } = GUIDES[guide]
    return (
      <Book
        title={tour.bookTitle}
        chapters={tour.chapters}
        current={visit.chapter}
        cover={cover}
        onTurnTo={(chapter) => onAction({ type: 'turnTo', chapter })}
        onClose={leave}
      />
    )
  }

  const speech = currentSpeech(content, visit)
  if (!speech) return null
  return (
    <DialogueBox
      speaker={name}
      portrait={portrait}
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
