// Os cinco projetos abertos por dentro: a tela, a planta (arquitetura), a escolha técnica e o número.
// Fontes: README de cada repositório e o perfil público no GitHub.
// Planta: caixas numa área de 960x456. `de`/`para` ligam as caixas; `volta` = seta nos dois sentidos.
export interface No { id: string; x: number; y: number; w?: number; t: string; s: string; forte?: boolean }
export interface Fio { de: string; para: string; volta?: boolean }
export interface Case {
  slug: string;
  frase: string;
  escolha: string;
  num: string;
  numTxt: string;
  nos: No[];
  fios: Fio[];
}

export const CASES: Case[] = [
  {
    slug: 'mitz',
    frase: 'A garrafa acompanha a rolagem, e a tampa rosqueia sozinha.',
    escolha: 'Só a garrafa de 900 ml é 3D. As outras quatro são imagens tiradas do mesmo modelo e desenhadas no mesmo canvas, para andarem juntas no celular sem tremer.',
    num: '1 de 5', numTxt: 'garrafas é 3D ao vivo, e a fila inteira anda junta.',
    nos: [
      { id: 'a', x: 40, y: 70, t: 'Rolagem', s: 'Lenis' },
      { id: 'b', x: 40, y: 290, t: 'Trechos presos', s: 'GSAP' },
      { id: 'c', x: 370, y: 180, t: 'Cena única', s: 'Three.js, um só canvas', forte: true },
      { id: 'd', x: 700, y: 40, t: 'Garrafa 900 ml', s: '3D, tampa e líquido' },
      { id: 'e', x: 700, y: 180, t: 'Outros 4 tamanhos', s: 'imagens do modelo' },
      { id: 'f', x: 700, y: 320, t: 'Fita de suco', s: 'shader que vira onda' },
    ],
    fios: [{ de: 'a', para: 'c' }, { de: 'b', para: 'c' }, { de: 'c', para: 'd' }, { de: 'c', para: 'e' }, { de: 'c', para: 'f' }],
  },
  {
    slug: 'sucatao',
    frase: 'O motorista fica sem sinal. O sistema continua.',
    escolha: 'Guardo tudo no celular e sincronizo quando o sinal volta, em vez de exigir internet no meio da coleta. Se escritório e motorista mexem na mesma ordem, uma mescla de três vias junta os dois.',
    num: 'R$ 1.600 → 800', numTxt: 'por mês de sistema, e a segunda ferramenta deixou de existir. Mais de R$ 15 mil por ano.',
    nos: [
      { id: 'a', x: 40, y: 70, t: 'App do motorista', s: 'abre sem internet' },
      { id: 'b', x: 40, y: 290, t: 'Banco no aparelho', s: 'Dexie: ordens e fotos' },
      { id: 'c', x: 370, y: 290, t: 'Mescla de 3 vias', s: 'TypeScript, com testes', forte: true },
      { id: 'd', x: 700, y: 290, t: 'Supabase', s: 'Postgres e regras de acesso' },
      { id: 'e', x: 700, y: 70, t: 'Painel do escritório', s: 'Vue 3' },
    ],
    fios: [{ de: 'a', para: 'b', volta: true }, { de: 'b', para: 'c', volta: true }, { de: 'c', para: 'd', volta: true }, { de: 'd', para: 'e', volta: true }],
  },
  {
    slug: 'trmotors',
    frase: 'O lead entra uma vez e chega sozinho onde precisa.',
    escolha: 'A API do ERP só recebe leads. Em vez de esperar por outra, leio os relatórios que ele já exporta, até os arquivos XLS que por dentro são XML.',
    num: '16 pessoas', numTxt: 'usam, entre SDRs, vendedores e donos. Estimativa de 375 a 700 horas poupadas por ano.',
    nos: [
      { id: 'a', x: 40, y: 70, t: 'Lead', s: 'cadastrado uma vez' },
      { id: 'b', x: 370, y: 70, t: 'CRM', s: 'React e Supabase', forte: true },
      { id: 'c', x: 700, y: 70, t: 'Revenda Mais', s: 'ERP, API de leads' },
      { id: 'd', x: 700, y: 290, t: 'Relatórios', s: 'XLS, XLSX e PDF' },
      { id: 'e', x: 370, y: 290, t: 'Importadores', s: 'pandas, lxml, pdfplumber' },
      { id: 'f', x: 40, y: 290, t: 'Painel dos donos', s: 'Django e Postgres' },
    ],
    fios: [{ de: 'a', para: 'b' }, { de: 'b', para: 'c' }, { de: 'c', para: 'd' }, { de: 'd', para: 'e' }, { de: 'e', para: 'f' }],
  },
  {
    slug: 'bau',
    frase: 'Várias IAs e várias pessoas, a mesma memória.',
    escolha: 'Testei cinco jeitos de guardar memória com as mesmas perguntas: Postgres, Postgres com vetor, Dolt, Mem0 e Graphiti. Ganhou o que grava em 20 ms e não gasta modelo de linguagem.',
    num: '86%', numTxt: 'de acerto do Postgres com busca vetorial, o melhor dos cinco no teste.',
    nos: [
      { id: 'a', x: 40, y: 40, t: 'Claude Code', s: 'plugin' },
      { id: 'b', x: 40, y: 180, t: 'ChatGPT', s: 'conector' },
      { id: 'c', x: 40, y: 320, t: 'Codex', s: 'conector' },
      { id: 'd', x: 370, y: 180, t: 'Servidor MCP', s: 'Bun, um processo só', forte: true },
      { id: 'e', x: 700, y: 70, t: 'Memória', s: 'Postgres' },
      { id: 'f', x: 700, y: 290, t: 'Painel', s: 'para as pessoas, em React' },
    ],
    fios: [{ de: 'a', para: 'd' }, { de: 'b', para: 'd' }, { de: 'c', para: 'd' }, { de: 'd', para: 'e', volta: true }, { de: 'd', para: 'f' }],
  },
  {
    slug: 'assistente',
    frase: 'A dúvida esperava meia hora pelo suporte. Agora, dois minutos.',
    escolha: 'A IA busca, reordena e só então responde, em vez de falar de memória. O que ela diz sai dos 97 vídeos-tutorial do ERP, transformados em texto.',
    num: '30–45 → 1–2 min', numTxt: 'para ter uma resposta. Cerca de 560 perguntas, em uso diário desde junho de 2026.',
    nos: [
      { id: 'a', x: 40, y: 70, t: 'Pergunta', s: 'da equipe de vendas' },
      { id: 'b', x: 370, y: 70, t: 'Busca vetorial', s: 'LanceDB' },
      { id: 'c', x: 700, y: 70, t: 'Reordenação', s: 'modelo pequeno, barato', forte: true },
      { id: 'd', x: 700, y: 290, t: 'Resposta', s: 'só com o que foi achado' },
      { id: 'e', x: 370, y: 290, t: 'Avaliação', s: '25 perguntas fixas' },
      { id: 'f', x: 40, y: 290, t: '97 vídeos', s: 'viram texto pesquisável' },
    ],
    fios: [{ de: 'a', para: 'b' }, { de: 'f', para: 'b' }, { de: 'b', para: 'c' }, { de: 'c', para: 'd' }, { de: 'd', para: 'e' }],
  },
];
