// Todos os projetos. A ordem daqui é a ordem na fita 3D, no índice e em /projetos.
// Mídia: public/videos/<slug>.mp4 e .jpg (960x456) e public/fita/<slug>.webp (mesma tela, para a fita).
// `result`: número real do painel do Google Meu Negócio do cliente (veja gmn.ts), com o período.
export type Tipo = 'site' | 'sistema';
export interface Projeto {
  slug: string;
  name: string;
  note: string;
  tipo: Tipo;
  dentro?: string; // o que há por dentro: só tecnologia conferida no código
  url?: string;
  demo?: string;
  codigo?: string;
  semVideo?: boolean;
  aviso?: string; // ex.: tela com dados fictícios
  result?: { n: string; text: string; period: string };
}

const FICTICIO = 'Tela com dados fictícios';

export const PROJETOS: Projeto[] = [
  { slug: 'mitz', name: 'Mitz', note: 'Suco de laranja', tipo: 'site', dentro: 'Three.js, GSAP e Lenis', url: 'https://mitz-astro.vercel.app' },
  { slug: 'sucatao', name: 'Sucatão Agrícola', note: 'Operação de caçambas, com app do motorista', tipo: 'sistema', dentro: 'Vue, Dexie e Supabase', aviso: FICTICIO },
  { slug: 'tezla', name: 'Hotel Tezla', note: 'Hotel em Primavera do Leste', tipo: 'site', url: 'https://www.tezlahotel.com.br',
    result: { n: '12.201', text: 'pessoas viram o perfil no Google', period: 'jun–nov/2026' } },
  { slug: 'trmotors', name: 'TR Motors', note: 'CRM e painel de gestão para revenda de veículos', tipo: 'sistema', dentro: 'React, Django e Postgres', aviso: FICTICIO },
  { slug: 'tron', name: 'Tron Locações', note: 'Geradores e içamento pesado', tipo: 'site', url: 'https://www.tronlocacoes.com.br',
    result: { n: '1.099', text: 'pessoas viram o perfil no Google', period: 'últimos 12 meses' } },
  { slug: 'bau', name: 'Baú do End', note: 'Memória compartilhada entre IAs e pessoas', tipo: 'sistema', dentro: 'MCP, Bun e Postgres', url: 'https://baudoend.mcp.grupotech.cloud' },
  { slug: 'cacambas', name: "Caçambas D'Itália", note: 'Locação de caçambas e andaimes', tipo: 'site', dentro: 'Astro', url: 'https://cacamba-dtalia.vercel.app' },
  { slug: 'assistente', name: 'Assistente GT Sistemas', note: 'IA que responde dúvidas do ERP', tipo: 'sistema', dentro: 'Python, LanceDB e reranking', semVideo: true,
    url: 'https://gtsistemas.streamlit.app/', codigo: 'https://github.com/Samuel-Drei/rag-gtsistemas' },
  { slug: 'plenus', name: 'Plenus', note: 'Infraestrutura de TI e controle de ponto', tipo: 'site', url: 'https://plenus-rho.vercel.app',
    result: { n: '794', text: 'pessoas viram o perfil no Google', period: 'último mês' } },
  { slug: 'klin', name: 'Klin', note: 'Sistema para clínicas de fisioterapia', tipo: 'sistema', url: 'https://www.klintech.app.br', demo: 'https://demo.klintech.app.br' },
  { slug: 'ambulancia', name: 'MR Resgate', note: 'Ambulância e UTI móvel', tipo: 'site', url: 'https://mr-resgates.vercel.app',
    result: { n: '621', text: 'pessoas viram o perfil no Google', period: 'último mês' } },
  { slug: 'realiza', name: 'Realiza Empregos', note: 'Vagas de emprego: site e manutenção dos apps', tipo: 'sistema', dentro: 'React Native e API REST', url: 'https://realizaempregos.com.br' },
  { slug: 'tgr', name: 'TGR Construtora', note: 'Obras e manutenção predial', tipo: 'site', dentro: 'Astro', url: 'https://tgr-construtora.vercel.app' },
  { slug: 'conectagro', name: 'ConectAgro', note: 'Aplicativo para o agronegócio', tipo: 'sistema', dentro: 'React e Capacitor', url: 'https://agro-forge.vercel.app' },
  { slug: 'jaleco', name: 'Kelly Jalecos', note: 'Jalecos bordados', tipo: 'site', url: 'https://kellyjalecos.vercel.app' },
  { slug: 'meajusta', name: 'ME Ajusta', note: 'Quiropraxia e fisioterapia', tipo: 'site', dentro: 'HTML, CSS e JavaScript', url: 'https://me-ajusta.vercel.app' },
  { slug: 'missoes', name: 'Missões Espontâneas', note: 'Institucional e doações', tipo: 'site', url: 'https://www.missoesespontaneas.com.br' },
  { slug: 'saobento', name: 'Construtora São Bento', note: 'Máquinas pesadas e terraplanagem', tipo: 'site', dentro: 'React e Vite', url: 'https://saobentoconstrutora.com.br' },
  { slug: 'grupotech', name: 'Grupo Tech', note: 'Institucional de tecnologia sob medida', tipo: 'site', url: 'https://grupo-tech.vercel.app' },
  // Help.Me fora da versão pública até confirmar os números e regravar sem a etiqueta do Lovable.
];

export const porSlug = (s: string) => PROJETOS.find((p) => p.slug === s)!;

// Automações e código aberto (sem tela para mostrar: aparecem como lista em /projetos)
export const ABERTOS = [
  { name: 'Relatórios de Meta Ads no WhatsApp', text: 'Fluxo em n8n para uma rede de 3 lojas: cerca de 8 horas de trabalho manual a menos por semana e R$ 300 por mês a menos em plataforma.', url: 'https://github.com/Samuel-Drei/ads_campaign-report-automation' },
  { name: 'Pipeline de prospecção por e-mail', text: 'Coleta e validação de contatos de empresas. Mais de 10 mil e-mails processados.', url: 'https://github.com/Samuel-Drei/email-scraper-automation' },
  { name: 'Palestra: mesma IA, dois lados', text: 'Slides interativos sobre IA e cibersegurança, feitos em HTML.', url: 'https://ia-ciberseguranca-slides.vercel.app' },
];
