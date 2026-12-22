/*
 * Falas da enfermeira. Tudo o que ela afirma foi conferido no repositório do ClinicAgent:
 * ao mudar o projeto, revise também este texto. O que ainda não existe é dito como plano.
 */

export interface TourLine {
  text: string
  /** Pergunta opcional desta fala. Quem não quiser perguntar só continua. */
  aside?: { question: string; answer: readonly string[] }
}

export const tourLines: readonly TourLine[] = [
  {
    text: 'Olá! Que bom receber você na clínica. Eu acompanho de perto o ClinicAgent, o projeto que Lucas Domingos criou para cuidar da agenda de clínicas como esta.',
  },
  { text: 'Vou contar como ele foi pensado. Avance no seu ritmo: se precisar sair, eu guardo o ponto em que paramos.' },
  {
    text: 'Tudo começou com uma cena comum. Em muitas clínicas, alguém passa o dia respondendo mensagens para marcar, remarcar e cancelar consultas.',
  },
  {
    text: 'É um trabalho repetitivo, mas delicado: basta uma anotação errada para duas pessoas chegarem no mesmo horário, ou para uma vaga ficar vazia.',
  },
  {
    text: 'O ClinicAgent nasceu desse problema. Ele recebe o pedido do paciente em linguagem comum, confere as regras da clínica e cuida da agenda.',
  },
  {
    text: 'O canal planejado é o WhatsApp, porque ele já faz parte do dia de muitos pacientes. A ideia é pedir um horário em uma conversa familiar, sem aprender a usar outra plataforma.',
  },
  {
    text: 'Essa ligação com o WhatsApp ainda não existe. Por enquanto, a conversa funciona em uma rota de demonstração, usada só durante o desenvolvimento.',
    aside: {
      question: 'Por que o WhatsApp ficou para depois?',
      answer: [
        'Porque essa etapa depende de uma clínica contratante. Antes dela, fazia mais sentido deixar prontas e testadas as regras da agenda, que valem para qualquer canal.',
        'Também falta a autenticação da API. Enquanto ela não existir, o projeto não abre nenhuma rota pública de conversa.',
      ],
    },
  },
  {
    text: 'Na conversa, o paciente escreve como falaria comigo: “quero remarcar minha limpeza de pele para sexta”. O assistente consulta os horários livres e combina um com ele.',
  },
  {
    text: 'O horário escolhido fica reservado por 30 minutos. Se o paciente confirma, a consulta está marcada. Se não responde, a reserva expira e o horário volta a ficar livre.',
  },
  {
    text: 'Quem entende a mensagem é um modelo de linguagem que roda localmente, com o Ollama. Ele identifica a intenção e escolhe uma das ferramentas que o sistema oferece, como listar horários ou marcar.',
  },
  {
    text: 'Mas escolher não é executar. A inteligência artificial aponta a ação e os dados, e a aplicação decide se aquilo é permitido. Essa separação evita que uma interpretação ruim passe por cima das regras.',
    aside: {
      question: 'E se ela entender errado?',
      answer: [
        'Se a ação quebrar uma regra, o sistema recusa e o assistente explica o motivo. Ele também é instruído a confirmar com o paciente antes de marcar, remarcar ou cancelar.',
        'Um engano que respeite todas as regras ainda pode acontecer. Por isso a marcação tem duas etapas: primeiro a reserva, depois a confirmação.',
      ],
    },
  },
  {
    text: 'Antes de reservar, a aplicação confere o expediente do profissional, os bloqueios, as outras consultas e o Google Agenda. A consulta precisa de pelo menos 5 horas e de no máximo 30 dias de antecedência.',
  },
  {
    text: 'Se o Google Agenda de um profissional estiver fora do ar, o sistema prefere não marcar. É melhor tentar de novo do que prometer um horário que já estava ocupado.',
  },
  {
    text: 'Cada alteração pedida ao assistente é registrada antes de ser executada. Se algo cair no meio do caminho, o sistema verifica o que de fato aconteceu, em vez de repetir a operação.',
  },
  {
    text: 'O código é dividido em camadas. As regras da agenda ficam no centro e não dependem do banco de dados, do Google nem do modelo de linguagem. Assim, cada parte pode evoluir sem arrastar as outras.',
  },
  {
    text: 'E há assuntos que não deixamos para a inteligência artificial. Quando o código reconhece um sinal de urgência, uma reclamação ou um pedido para falar com alguém, a conversa vai direto para a equipe da clínica.',
    aside: {
      question: 'O que acontece depois disso?',
      answer: [
        'O assistente para de responder naquela conversa, e nenhuma ferramenta é executada até a equipe devolvê-la.',
        'Falta uma parte importante: hoje a equipe ainda não recebe um aviso automático quando isso acontece.',
      ],
    },
  },
  {
    text: 'O que buscamos com tudo isso é gastar menos tempo com mensagens repetitivas, evitar conflitos de horário e deixar a equipe mais livre para quem está na sala de espera.',
  },
  {
    text: 'E, com franqueza, ele ainda está em desenvolvimento. As regras da agenda estão prontas e testadas, mas faltam a interface de conversa, o WhatsApp e a autenticação, indispensável antes de atender pacientes reais.',
  },
]

export const greetings = {
  /** Ao voltar antes de terminar a apresentação. */
  resume: 'Que bom ver você de novo! Quer continuar de onde paramos?',
  /** Ao voltar depois de receber o livro. */
  welcome: 'Olá de novo! Como posso ajudar?',
} as const

export const farewellLines: readonly string[] = [
  'Foi um prazer receber você! Preparei um livro com o essencial do projeto, em capítulos curtos, para você consultar quando quiser.',
  'Ele fica com você enquanto estiver na vila. Para abrir de novo, use a tecla L ou fale comigo. Boa leitura!',
]
