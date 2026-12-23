import type { TalkLine } from '../guidedTour.ts'
import { contactLinks } from '../profile.ts'

/*
 * Falas do mestre de obras. O Fitness ainda está em construção: nada aqui pode soar como pronto
 * nem prometer recursos ou datas.
 */

export const tourLines: readonly TalkLine[] = [
  { text: 'Opa, aventureiro! Cuidado com os materiais por aqui. Estamos levantando uma nova academia para a vila!' },
  {
    text: 'Ainda tem bastante trabalho pela frente. Estamos preparando um espaço onde o pessoal poderá treinar, fortalecer o corpo e superar seus próprios limites.',
  },
  { text: 'Por enquanto, a entrada continua fechada. Quando estiver tudo pronto, você poderá conhecer o lugar!' },
  {
    text: 'Esta obra representa o Fitness, um projeto do Lucas Domingos ainda em construção. Enquanto isso, dá para ver o trabalho dele no GitHub ou chamar no LinkedIn e por e-mail.',
    links: contactLinks,
  },
]
