export interface Question {
  question: string
  answer: readonly string[]
}

export const questionsIntro = {
  first: 'Nosso passeio termina aqui, mas ainda há alguns bastidores para conhecer. Algum deles desperta sua curiosidade?',
  again: 'Quer espiar mais algum bastidor?',
} as const

/** Curiosidades do fim da visita, na ordem em que aparecem. */
export const questions: readonly Question[] = [
  {
    question: 'O que acontece entre a mensagem e a resposta?',
    answer: [
      'Primeiro, o sistema reúne o que ajuda a entender o pedido: as instruções do assistente, a data e a hora da clínica e as últimas mensagens.',
      'Depois, mostra à inteligência artificial uma lista de ações possíveis, como ver os horários livres. Ela escolhe uma, e o sistema executa e devolve o resultado.',
      'Só então a resposta é escrita. É parecido com um atendente que consulta a agenda antes de falar com você.',
    ],
  },
  {
    question: 'E se duas pessoas quiserem o mesmo horário?',
    answer: [
      'Fica com quem reservar primeiro. Enquanto a reserva vale, aquele horário deixa de ser oferecido às outras pessoas.',
      'E se os dois pedidos chegarem no mesmo instante? O banco de dados aceita só uma consulta ativa começando naquela hora com aquele profissional. O outro pedido é recusado.',
    ],
  },
  {
    question: 'O que o assistente lembra das conversas?',
    answer: [
      'As mensagens ficam guardadas, e ele relê as mais recentes antes de responder. Já as consultas marcadas ele confere direto na agenda, sem confiar na lembrança.',
      'Antes de guardar, o sistema troca CPF, e-mail e telefone por marcadores. Nomes e relatos escritos livremente ainda podem ficar no texto.',
      'E essa memória tem prazo. No ajuste padrão, o histórico é apagado depois de 180 dias sem mensagens. Se o paciente pedir a exclusão antes disso, a equipe recebe o pedido.',
    ],
  },
  {
    question: 'Por que não deixar a IA decidir tudo?',
    answer: [
      'Porque conversar e seguir regras são talentos diferentes. A inteligência artificial lida bem com frases imprevisíveis, mas uma agenda precisa aplicar a mesma regra todas as vezes.',
      'Por isso as regras ficam em uma parte separada do sistema. O modelo de IA pode ser trocado sem que as regras da clínica precisem ser reescritas.',
    ],
  },
  {
    question: 'Como saber se tudo isso funciona?',
    answer: [
      'O projeto tem mais de 400 testes automáticos. São pequenas conferências que o computador repete a cada proposta de mudança no código.',
      'Eles ensaiam situações difíceis: alguém tentando ver dados de outra clínica, dois pedidos ao mesmo tempo ou uma falha no meio da marcação.',
      'Nesses ensaios, uma IA simulada faz o papel da verdadeira. Isso verifica as regras, mas não a qualidade de cada frase, que ainda pede avaliação de uma pessoa.',
    ],
  },
]
