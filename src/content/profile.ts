export const profile = {
  name: 'Lucas Domingos',
  role: 'desenvolvedor backend C# e .NET',
  about: [
    'Sou Lucas Domingos, desenvolvedor backend formado em Análise e Desenvolvimento de Sistemas pela UDF. Meu foco é o ecossistema C#/.NET.',
    'Gosto de pegar um problema real, entender as regras por trás dele e transformá-las em software: APIs e sistemas em que a regra de negócio tem um lugar claro no código. Minha experiência prática vem de projetos próprios, como os que formam esta vila.',
    'Me interesso por arquitetura de software, APIs REST, bancos de dados e segurança. Procuro escrever código organizado, que continue fácil de entender e de manter quando o sistema cresce.',
    'Uso ferramentas de inteligência artificial para acelerar o desenvolvimento, sem abrir mão de compreender cada decisão técnica.',
  ],
  education: {
    course: 'Análise e Desenvolvimento de Sistemas',
    school: 'UDF',
    status: 'Formação concluída',
    text: 'A base sobre a qual desenvolvo os projetos desta vila.',
  },
  email: 'domingoslucas81@gmail.com',
  github: 'https://github.com/lucas1vs',
  linkedin: 'https://www.linkedin.com/in/lucasdomingosdev/',
} as const

/** Contatos mostrados no fim das conversas e dos livros. */
export const contactLinks = [
  { label: profile.email, href: `mailto:${profile.email}` },
  { label: 'GitHub do Lucas', href: profile.github },
  { label: 'LinkedIn do Lucas', href: profile.linkedin },
] as const
