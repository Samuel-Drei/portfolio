# Portfólio de Samuel Andrei

Site com os projetos e os resultados dos clientes no Google Meu Negócio. Astro 7, estático. No ar em https://samuelandrei.vercel.app

```sh
npm install
npm run dev
npm run build    # gera dist/
npm run preview
```

## Onde mudar

| O quê | Arquivo |
|---|---|
| Contatos, mensagens do WhatsApp e menu | `src/data/site.ts` |
| Projetos | `src/data/sites.ts` |
| Números do Google Meu Negócio | `src/data/gmn.ts` |
| Seções da página inicial | `src/pages/index.astro` e `src/components/` |
| Página com todos os projetos | `src/pages/projetos.astro` |
| Título e descrição de cada página | O próprio arquivo em `src/pages/` |
| Dados estruturados para o Google | `src/layouts/Base.astro` |
| Animações | `src/scripts/main.ts` |

**Projeto novo:** acrescente em `src/data/sites.ts` e ponha `<video>.mp4` e `<video>.jpg` em `public/videos/`. Com `home: true` ele aparece também na página inicial.

**Números:** use só os do painel Desempenho do Perfil da Empresa, com o período e a autorização do cliente. Alguns se repetem no campo `result` de `src/data/sites.ts` e em `src/components/Hero.astro`: atualize todos juntos.

**Domínio novo:** troque em `astro.config.mjs`, `public/robots.txt` e `public/sitemap.xml`.
