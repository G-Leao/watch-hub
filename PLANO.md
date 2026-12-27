# Watch Hub — plano de evolução em fases

Execução em etapas: cada fase tem escopo fechado, validação própria
(`npm run lint`, `npm run build`, `npm run check`) e um PR próprio.
A fase seguinte só começa depois do merge da anterior.

Estado de partida (25/12/2026): acervo com 126 referências de 56 manufaturas,
120 com foto oficial, fichas técnicas 94% completas, showcase coverflow e
Home enxuta na `main` (PRs #2 a #6 mergeados). Sem deploy público e sem CI
criada no repositório.

## Fase 1 — Demo pronta para publicar + CI

- Verificar se já existe deploy: não existe. Os endereços plausíveis
  (`watch-hub.vercel.app`, `watchhub.vercel.app`) são de projetos de
  terceiros (Create React App e Next.js, não este Vite) e não há
  `vercel.json` no repositório.
- Adicionar `vercel.json` com rewrite de SPA (o app usa `BrowserRouter`;
  sem isso, abrir `/explorar` ou `/detalhes/...` direto dá 404).
- Atualizar o README: números reais do acervo, seção de demo com o passo a
  passo de publicação e comandos de validação.
- CI: confirmar que `.github/workflows/ci.yml` ainda não existe e deixar o
  conteúdo pronto no corpo do PR para criação pela interface do GitHub.
- Publicação em si é manual (importar o repositório na Vercel); depois do
  deploy, registrar a URL real no README e no portfólio.

## Fase 2 — Acervo, lote 1 (+~30 referências)

- Referências reais novas, de manufaturas/modelos ainda não cobertos,
  sem duplicidade de marca + referência (trava já existe no `check`).
- Foto oficial de cada peça: baixar do site/CDN da manufatura e otimizar
  quando possível; se o CDN bloquear, ligar a URL oficial. Crédito
  "Foto oficial <marca>" e fonte registrados na ficha.
- Ficha técnica no padrão de `src/data/specs.js`, só com dado documentado
  na referência exata — campo sem confirmação continua "Indisponível".
- Descrição completa e única por peça; contagens do `scripts/check.mjs`
  atualizadas para o novo total.

## Fase 3 — Acervo, lote 2 (+~30 referências)

- Mesmo padrão da Fase 2, priorizando manufaturas do registro ainda sem
  fichas e lacunas de segmento (entrada/contemporânea).
- Revisar as 6 peças que hoje estão sem foto oficial e tentar fechar
  campos centrais ainda indisponíveis, sempre com fonte.

## Fase 4 — Vitrine da demo

- Com a demo no ar: `og:image`, favicon e metadados sociais no
  `index.html`; screenshot e link da demo no README.
- Link da demo no portfólio e nos READMEs de perfil.
- Revisão de peso das imagens e do bundle para a primeira carga no celular.

## Fase 5: busca e filtros do acervo

- Sugestões de marca, modelo e referência enquanto digito na busca.
- Filtro "somente foto oficial", para separar as peças com foto da
  manufatura das que usam mostrador ilustrativo rotulado.
- Filtro por tamanho da caixa em faixas (até 36, 37 a 39, 40 a 42 e
  43 mm ou mais), pela primeira medida da ficha, e ordenação por menor
  ou maior caixa. Peça com medidas alternativas documentadas fica fora
  do filtro de caixa, sem eu escolher uma medida por ela.
- Chips de filtros ativos acima dos resultados, removíveis um a um,
  com os filtros continuando na URL para compartilhar a busca.

## Regras de todas as fases

- Nada inventado: especificação, preço e ano só com fonte registrada.
- Preço oficial, anunciado e negociado nunca se misturam.
- Validação completa antes de abrir o PR; merge sempre manual.
