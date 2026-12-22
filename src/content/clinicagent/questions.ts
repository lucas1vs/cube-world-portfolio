export interface Question {
  question: string
  answer: readonly string[]
}

export const questionsIntro = {
  first:
    'Essa foi a visão geral do ClinicAgent! Talvez tenha ficado alguma curiosidade sobre como ele foi feito. Quer conhecer melhor algum assunto?',
  again: 'Quer saber mais alguma coisa?',
} as const

/** Curiosidades do fim da visita, na ordem em que aparecem. */
export const questions: readonly Question[] = [
  {
    question: 'Como a inteligência artificial entende as mensagens?',
    answer: [
      'A cada mensagem, o sistema monta um contexto com as instruções do assistente, a data e a hora da clínica e as últimas mensagens. É isso que dá sentido a uma frase solta como “pode ser amanhã”.',
      'Junto vai a lista de ferramentas disponíveis. O modelo escolhe uma, o sistema executa e devolve o resultado, e só então ele escreve a resposta ao paciente.',
      'Quem está conversando é definido pelo servidor, nunca pelo modelo. Nada do que for escrito na conversa muda essa identidade.',
    ],
  },
  {
    question: 'Como evitamos agendamentos duplicados?',
    answer: [
      'São três cuidados. Primeiro, um horário só é oferecido se o serviço inteiro couber nele, sem se sobrepor a consultas, bloqueios ou compromissos do Google Agenda.',
      'Depois, o próprio banco de dados recusa duas consultas ativas que comecem no mesmo horário com o mesmo profissional. Se dois pedidos chegarem juntos, só um passa.',
      'Por fim, mensagens e operações têm uma identificação única. Se a mesma mensagem for reenviada, o assistente devolve a resposta que já deu, sem marcar de novo.',
    ],
  },
  {
    question: 'Por que escolhemos essa arquitetura?',
    answer: [
      'Porque as regras da clínica duram mais do que as ferramentas. O domínio sabe quando uma consulta pode ser remarcada, mas não sabe qual banco de dados ou modelo está do outro lado.',
      'O caso de uso que marca uma consulta é o mesmo para a API e para o assistente. A regra é escrita e testada em um só lugar, e a inteligência artificial não ganha um atalho.',
      'Isso tem um custo: são mais arquivos e mais disciplina. Aqui compensa, porque o canal de conversa e o modelo ainda podem mudar bastante.',
    ],
  },
  {
    question: 'Como protegemos os dados dos pacientes?',
    answer: [
      'O CPF é guardado criptografado. Para encontrar um cadastro, o sistema compara um código derivado dele, sem precisar abrir o número.',
      'Nas conversas, CPF, e-mail e telefone são trocados por marcadores antes de a mensagem ser gravada ou chegar ao modelo. E o histórico tem prazo: por padrão, é apagado após 180 dias sem mensagens.',
      'Há limites que preferimos deixar claros. O filtro reconhece padrões, então nomes e relatos escritos livremente ainda passam, e a API ainda não tem autenticação. Por isso ele não está em uso com pacientes.',
    ],
  },
  {
    question: 'Como testamos se o sistema funciona corretamente?',
    answer: [
      'Com testes automatizados em várias camadas: as regras do domínio, os casos de uso, a gravação em um banco em memória e a API recebendo requisições como as de um cliente.',
      'Nos testes da conversa, um modelo simulado entra no lugar do verdadeiro. Assim dá para provocar situações difíceis, como uma queda no meio da marcação, e conferir que nada foi repetido.',
      'O que esses testes não medem é a qualidade do texto de um modelo real. Eles verificam que as regras continuam valendo mesmo quando o modelo falha.',
    ],
  },
]
