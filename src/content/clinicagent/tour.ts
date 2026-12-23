import type { TalkLine, TourLine } from '../guidedTour.ts'
import { contactLinks } from '../profile.ts'

/*
 * Falas da enfermeira. Tudo o que ela afirma foi conferido no repositório do ClinicAgent:
 * ao mudar o projeto, revise também este texto. Só entra aqui o que existe.
 */

export const tourLines: readonly TourLine[] = [
  {
    text: 'Olá, que bom receber você! Este é o ClinicAgent, um projeto de agendamento para clínicas criado pelo Lucas Domingos. Venha, eu mostro como ele funciona.',
  },
  { text: 'Vamos no seu ritmo. Se precisar sair no meio do caminho, eu guardo o ponto em que paramos.' },
  {
    text: 'Imagine a recepção em um dia cheio. Enquanto alguém espera no balcão, chegam mensagens pedindo para marcar, remarcar ou cancelar uma consulta.',
  },
  {
    text: 'Responder a todas dá trabalho, e qualquer distração pesa: um horário anotado errado pode colocar duas pessoas na mesma vaga.',
  },
  {
    text: 'O ClinicAgent foi criado para dividir esse trabalho. Ele é um assistente que conversa com o paciente e cuida da agenda, ao lado da equipe.',
  },
  {
    text: 'O paciente escreve do jeito que fala: “preciso mudar minha limpeza de pele para sexta”. O assistente entende o pedido, procura os horários livres e combina um com ele.',
    aside: {
      question: 'Ele entende qualquer jeito de falar?',
      answer: [
        'Não é preciso decorar comandos. Até uma frase curta, como “pode ser amanhã”, ganha sentido com as últimas mensagens da conversa.',
        'Mas ele também pode não entender. Nesse caso, a orientação é passar a conversa para a equipe depois de duas tentativas.',
      ],
    },
  },
  {
    text: 'Quem lê a mensagem é um modelo de inteligência artificial que roda localmente, com um programa chamado Ollama. Assim, a conversa não precisa passar por um serviço de IA na internet.',
  },
  {
    text: 'Agora, o detalhe de que mais gosto: a inteligência artificial sugere, mas não decide. Ela diz “este paciente quer marcar na sexta”, e o sistema confere se isso é permitido.',
    aside: {
      question: 'E se ela se enganar?',
      answer: [
        'Se o pedido quebrar uma regra da clínica, o sistema recusa, e o assistente explica o motivo ao paciente.',
        'Se o engano for no dia ou na hora, ainda dá tempo de perceber: o horário fica apenas reservado até o paciente confirmar.',
      ],
    },
  },
  {
    text: 'Antes de reservar, o sistema olha o expediente do profissional, os bloqueios e as outras consultas. Se o Google Agenda estiver conectado, os compromissos de lá também contam.',
  },
  {
    text: 'A reserva espera 30 minutos pelo sim do paciente. Sem resposta, o horário volta a ficar livre para outra pessoa.',
  },
  {
    text: 'Remarcar e cancelar também fazem parte da conversa, até 4 horas antes da consulta. Mais perto do horário, quem resolve é a equipe.',
  },
  {
    text: 'E nada depende só da memória. A conversa fica guardada, e cada mudança na agenda é anotada antes de começar. Se algo falhar no meio, o sistema confere o que já foi feito, em vez de marcar de novo.',
  },
  {
    text: 'Há momentos em que o melhor é uma pessoa. Quando o sistema reconhece um sinal de urgência, uma reclamação ou um pedido para falar com alguém, a conversa vai para a equipe.',
    aside: {
      question: 'Como a equipe assume a conversa?',
      answer: [
        'O assistente para de responder, e as novas mensagens ficam guardadas para a equipe. Com o assunto resolvido, ela pode devolver a conversa a ele.',
        'Essas conversas ficam reunidas em uma lista, no ambiente de demonstração. É nela que a equipe vê quem espera por atendimento.',
      ],
    },
  },
  {
    text: 'A equipe tem sua própria entrada, com login e senha. Recepcionistas cuidam das consultas e dos pacientes. Administradores também ajustam a agenda da clínica e os acessos.',
  },
  {
    text: 'E cada clínica enxerga apenas o que é dela. Várias podem usar o mesmo sistema sem que os pacientes de uma apareçam para a outra.',
  },
  {
    text: 'E este é o ClinicAgent: agenda, assistente e acesso da equipe, cada um com seu papel. A conversa acontece em um ambiente de demonstração, e cada pedido passa pelas regras da clínica.',
  },
  {
    text: 'No fim, a ideia é simples: menos tempo repetindo as mesmas respostas e mais atenção para quem está na sala de espera.',
  },
]

export const greetings = {
  /** Ao voltar antes de terminar a apresentação. */
  resume: 'Que bom ver você de novo! Seguimos o passeio de onde paramos?',
  /** Ao voltar depois de receber o livro. */
  welcome: 'Olá de novo! O que você gostaria de ver?',
} as const

export const farewellLines: readonly TalkLine[] = [
  { text: 'Obrigada pela companhia! Preparei um livro com o que vimos hoje e alguns bastidores da construção, para você folhear com calma.' },
  { text: 'Ele fica com você enquanto estiver na vila. Para abrir de novo, use a tecla L ou fale comigo. Boa leitura!' },
  {
    text: 'Ah, e se ficar alguma dúvida sobre o ClinicAgent, fale com quem o criou! Você encontra o Lucas no GitHub, no LinkedIn e por e-mail.',
    links: contactLinks,
  },
]
