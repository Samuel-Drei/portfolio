# Portfólio de Samuel Andrei

Site com os projetos, a arquitetura de cinco deles e os números de cada um. Astro 7, estático. No ar em https://samuelandrei.vercel.app

```sh
npm install
npm run dev
npm run build    # gera dist/
npm run preview
```

## A ideia

"Pode olhar por dentro." Por fora aparece a tela pronta; por dentro, a engenharia. Isso se repete na fita 3D do topo (o avesso da fita e a lente mostram a estrutura) e nos cinco projetos (o botão abre a planta).

## Onde mudar

| O quê | Arquivo |
|---|---|
| Contatos, mensagens do WhatsApp e menu | `src/data/site.ts` |
| Projetos (fita, índice e `/projetos`) | `src/data/projects.ts` |
| Os cinco projetos abertos: texto, número e planta | `src/data/cases.ts` |
| Números do Google Meu Negócio (`/resultados-google`) | `src/data/gmn.ts` |
| Seções da página inicial | `src/pages/index.astro` e `src/components/` |
| Vídeos do topo e do contato final | `public/hero/` e `public/cta/` |
| Currículo em PDF (botões de baixar) | `public/assets/` (caminho em `src/data/site.ts`) |
| Fita 3D (WebGL, com `ogl`) | `src/scripts/fita.ts` |
| Rolagem, lente, corrida, terminal e filtros | `src/scripts/main.ts` |
| Título, descrição e dados para o Google | `src/pages/` e `src/layouts/Base.astro` |

**Projeto novo:** acrescente em `src/data/projects.ts` e ponha `<slug>.mp4` e `<slug>.jpg` (960x456) em `public/videos/` e `<slug>.webp` (960x456) em `public/fita/`. Projeto sem vídeo: marque `semVideo: true`; em `public/videos/` basta o `.jpg`.

**Números:** só os reais, com fonte. Os do Google vêm do painel Desempenho de cada cliente, com o período e a autorização. Alguns se repetem no campo `result` de `src/data/projects.ts`: atualize juntos.

**Telas de sistemas:** use sempre dados fictícios e deixe o `aviso` no projeto.

**Sem animação:** com movimento reduzido, economia de dados ou sem WebGL, o topo usa `public/fita/parada.webp`. Se a fita mudar muito, refaça essa imagem e `public/og.jpg`.

**Domínio novo:** troque em `astro.config.mjs`, `public/robots.txt` e `public/sitemap.xml`.
