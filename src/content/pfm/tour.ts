import type { TalkLine, TourLine } from '../guidedTour.ts'
import { contactLinks } from '../profile.ts'

/*
 * Falas do banqueiro. Tudo o que ele afirma foi conferido no código do PFM:
 * ao mudar o projeto, revise também este texto.
 */

export const tourLines: readonly TourLine[] = [
  {
    text: 'Ah, uma visita! Que bom receber você. Este é o PFM, um projeto de gestão financeira pessoal criado pelo Lucas Domingos.',
  },
  {
    text: 'Está vendo este livro-caixa? Anda sempre comigo. Aprendi cedo que dinheiro sem registro vai embora sem se despedir. Venha, eu mostro como cuidamos disso aqui.',
  },
  {
    text: 'Pense no fim de um mês comum. O salário entrou, as contas foram pagas e fica aquela dúvida: para onde foi o resto?',
  },
  {
    text: 'O PFM nasceu para responder a essa pergunta. Cada valor que entra ou sai vira um registro, e os registros contam a história do seu dinheiro.',
  },
  {
    text: 'Primeiro, separamos as gavetas: conta bancária, carteira, vale-refeição, vale-alimentação, vale-transporte. Cada uma tem seu saldo. Você já separa o seu dinheiro assim?',
    aside: {
      question: 'E se eu misturar tudo?',
      answer: [
        'Acontece muito. O perigo é contar com um dinheiro que não serve para tudo: o vale-refeição paga o almoço, mas não o aluguel.',
        'Com as gavetas separadas, cada saldo diz a verdade. E passar dinheiro de uma para outra é só uma transferência: não conta como ganho nem como gasto.',
      ],
    },
  },
  {
    text: 'Aqui ninguém escreve o saldo à mão: ele é a soma do que foi confirmado. O salário que ainda vai cair pode ficar anotado como previsto, sem se misturar ao que você já tem.',
  },
  {
    text: 'Depois vêm as etiquetas: alimentação, moradia, lazer e as que você quiser criar. Toda despesa recebe uma. Você saberia dizer qual delas mais pesa no seu mês?',
    aside: {
      question: 'Nem imagino. Como descubro?',
      answer: [
        'Os gastos pequenos são os mais silenciosos: um lanche aqui, um passeio ali. Sozinhos, quase não aparecem.',
        'Quando cada um tem sua etiqueta, o PFM soma tudo por categoria e mostra quanto cada uma representa no total. Aí eles param de se esconder.',
      ],
    },
  },
  {
    text: 'Com as etiquetas no lugar, dá para planejar. Você reserva uma parte da renda para cada categoria, em porcentagem ou em reais, e acompanha quanto já usou.',
  },
  {
    text: 'E o orçamento não tranca o cofre, viu? Ele mostra quando uma categoria se aproxima do limite ou passa dele. A decisão continua sendo sua.',
  },
  {
    text: 'Algumas contas sempre voltam: o aluguel, uma assinatura, o próprio salário. Você registra uma vez, e o PFM prepara as próximas, à espera da sua confirmação.',
  },
  {
    text: 'Já uma compra parcelada tem começo e fim. Um curso em dez vezes é um compromisso só, e cada parcela vira despesa quando é paga.',
  },
  {
    text: 'Agora, o cartão de crédito, que já confundiu muito livro-caixa. Aqui, a despesa é a compra. Pagar a fatura só acerta a dívida, sem contar o mesmo gasto outra vez.',
  },
  {
    text: 'Se a compra for parcelada, ela ocupa o limite inteiro na hora, e cada parcela já aparece na fatura em que vai cair. Você costuma olhar as parcelas que ainda vêm?',
    aside: {
      question: 'Só quando a fatura chega.',
      answer: [
        'Muita gente descobre assim. Aqui, as próximas faturas já ficam à vista, com as parcelas que cabem a cada uma.',
        'Antes de comprar mais alguma coisa, dá para saber quanto do limite está livre e o que os próximos meses já têm para pagar.',
      ],
    },
  },
  {
    text: 'E então juntamos tudo no resumo do mês: quanto entrou, quanto saiu e em quê. Hoje, você consegue ver com facilidade para onde o seu dinheiro vai?',
    aside: {
      question: 'Mais ou menos.',
      answer: [
        'Já é um começo! O resumo reúne todas as suas fontes, então não é preciso comparar um extrato com outro.',
        'E os relatórios mostram o caminho mês a mês: a média, o mês mais caro, o mais leve e a categoria que mais cresceu.',
      ],
    },
  },
  {
    text: 'Um bom livro-caixa não se rasura. Um registro confirmado não é apagado: se houve engano, anotamos um estorno, e a história continua completa.',
  },
  {
    text: 'Também sou cuidadoso com as chaves. Quem entra informa a senha e um código enviado por e-mail, e cada pessoa alcança somente os próprios registros.',
  },
  {
    text: 'O PFM trabalha como a casa-forte atrás desta porta. Ele é uma API: guarda, confere e calcula nos bastidores, e outros programas conversam com ele.',
  },
  {
    text: 'No fundo, é isto: saber de onde o dinheiro vem, para onde vai e o que já está prometido. Com as contas claras, decidir fica mais leve.',
  },
]

export const greetings = {
  resume: 'Ora, você voltou! Deixei a página marcada. Seguimos de onde paramos?',
  welcome: 'Que bom ver você de novo! O que vamos consultar hoje?',
} as const

export const farewellLines: readonly TalkLine[] = [
  { text: 'Foi um prazer fazer as contas com você! Separei um livro sobre o PFM, com o que vimos hoje e alguns detalhes da construção.' },
  { text: 'Ele fica com você enquanto estiver na vila. Para abrir de novo, use a tecla L ou fale comigo. E cuide bem das suas moedas!' },
  {
    text: 'Ah, mais uma anotação! Se quiser conversar com quem criou o PFM, você encontra o Lucas no GitHub, no LinkedIn e por e-mail.',
    links: contactLinks,
  },
]
