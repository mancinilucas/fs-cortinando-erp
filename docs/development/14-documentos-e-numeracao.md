# Fase complementar — Identidade dos documentos e número comercial

**Status:** IMPLEMENTAÇÃO CONCLUÍDA em 2026-11-28, exceto a aceitação visual do DOCVIS-05. NUMERO-01..03 e DOCVIS-01..04 concluídas; gates verdes. D350 e D356 aprovadas em 2026-11-26; D348, D349, D351–D355 e D357 aprovadas em 2026-11-28.
**Fontes de verdade:** `PROJECT_SPEC.md` §2.7, §4.3, §10.2–§10.4, §10.6, §11, §14.2; `ARCHITECTURE.md` §16; `docs/development/08-documentos.md` D143–D209; `docs/development/04-orcamentos.md` D81–D82; `docs/development/11-frontend-visual.md` UI-01–UI-04.
**Relação com a UFIN:** esta iniciativa **não** faz parte da UFIN, encerrada em UFIN-07. A UFIN tocou o PDF apenas como regressão (`backend/test/financial-composition-regression.e2e-spec.ts`); não alterou layout, tipografia nem o formato do número.
**Relação com a Fase 12:** esta iniciativa **não** faz parte do hardening/deploy. Ela completa requisitos de apresentação já presentes em `PROJECT_SPEC.md` §4.3 e §10.2.

---

## 1. Problema

### 1.1 O PDF comercial não tem tratamento visual

O `PROJECT_SPEC.md` §10.2 (linhas 1112–1140) exige que o PDF comercial apresente "hierarquia visual clara, cabeçalho, identificação do orçamento, dados do cliente, serviços por ambiente, valor final em destaque e validade". O requisito foi reforçado em 2026-11-07 (commit `e161ecc`, `docs(spec): project spec update`).

O renderer atual (`backend/src/modules/orcamentos/infrastructure/documents/pdf-lib-quote-document-renderer.ts`) entrega o conteúdo correto, mas com apresentação de documento de texto:

- uma única cor (preto) e um único cinza para filetes (`:151-158`);
- Helvetica 10/12 em todo o corpo, 16 no título, 11 nos rótulos de seção, 12 no total (`:35-40`);
- cabeçalho como duas linhas de texto (`:284-299`);
- total como mais uma linha em negrito (`:384-409`);
- logo ausente: `assets/` contém apenas `.gitkeep` e o loader procura `assets/logo.png` (`business-logo-loader.ts:9-11`);
- ordem de produção com tabela de filetes finos (`:428-507`).

A Fase 8 fechou com aceitação **funcional** e deixou a finalização visual pendente do PNG da logo (D150). Nenhuma development spec cobre a reformulação visual; a Fase 12 também não a inclui.

### 1.2 O prefixo `ORÇ-` do número comercial

O formato anterior era `ORÇ-AAAA-NNN` (`PROJECT_SPEC.md` §4.3; `ARCHITECTURE.md` §12). A decisão D81 (`04-orcamentos.md:193-208`) aprovou explicitamente o `Ç` maiúsculo e **rejeitou** `ORC` sem cedilha "por contrariar o formato comercial explícito de `PROJECT_SPEC` §4.3".

O dono do produto agora rejeita o prefixo acentuado. A mudança é legítima, mas **inverte uma decisão anterior** e exige atualizar as fontes de verdade antes do código: `PROJECT_SPEC.md` §4.3 (fonte de comportamento) e D81/D82 (spec de implementação) precisam ser substituídas de forma explícita, não silenciosa.

O prefixo aparece em:

| Camada | Ocorrências | Observação |
|---|---|---|
| Domínio | `quote-number.ts:5` (regex) e `:48-54` (formatação) | única fonte da verdade do formato |
| Testes | `quote-number.spec.ts`, `quote-domain-regression.spec.ts`, `backend/test/orcamentos.e2e-spec.ts:20` | formatos canônicos e regex E2E |
| Mapper | `quote.mapper.ts:123` (`QuoteNumber.parse`) | **quebra ao carregar linhas com prefixo antigo** |
| Dados | `quotes.quote_number` (String única) e `quote_history.details.quoteNumber` (JSON) | exigem backfill ou descarte explícito |
| Documentação | `PROJECT_SPEC.md`, `ARCHITECTURE.md`, `04-orcamentos.md` | exemplos e regras |
| Frontend | nenhum literal | o valor é opaco; não há parse nem formatação local |
| Busca | `ILIKE %termo%` sobre o valor armazenado (`prisma-search-quotes.query.ts:40-46`) | prefixo-agnóstica, não muda |

As regras de numeração **não mudam**: sequencial anual, reinício por ano, número nunca reutilizado, exclusão de rascunho não libera número, lacunas aceitáveis, mesmo número em todo o ciclo. Apenas o literal do prefixo muda.

---

## 2. Escopo e não escopo

### 2.1 Incluído

- tokens visuais e primitivas de layout restritas ao renderer de documentos;
- reformulação visual do PDF comercial e da ordem de produção;
- uso da logo fixa, quando o asset existir (D150);
- decisão e aplicação do novo prefixo do número comercial;
- atualização de `PROJECT_SPEC.md` §4.3/§10.2, `ARCHITECTURE.md`, D81/D82 e exemplos normativos;
- migração/backfill dos números existentes, ou descarte explícito do banco de desenvolvimento;
- testes, gates e documentação de fechamento.

### 2.2 Não escopo

- alterar `PROJECT_SPEC.md` §10.2 além do exemplo do número; regras de conteúdo permanecem;
- adicionar campos às projeções fechadas (data de emissão, endereço do negócio, subtotal, preço por cortina);
- alterar `Quote`, use cases, contratos HTTP, DTOs de resposta ou o frontend;
- persistir, versionar ou armazenar PDF;
- HTML/Chromium, template engine, upload/CRUD de logo, assinatura, QR Code ou marca d'água;
- alterar as regras de numeração (sequência anual, unicidade, padding, fuso `America/Sao_Paulo`);
- alterar schema Prisma (o backfill de dados não é alteração de schema);
- reescrever documentos de auditoria históricos (`01-prisma-audit.md`, `04-orcamentos-audit.md`, `08-documentos-audit.md`, `11-frontend-audit.md`).

---

## 3. Marcadores

| Marcador | Significado |
|---|---|
| `[F]` | determinado pelas fontes; a implementação deve seguir |
| `[P]` | proposta desta spec; pode ser implementada após o fechamento das decisões `[V]` correlatas |
| `[V]` | exige validação humana antes da implementação |
| `[A]` | aprovada por validação humana |

Nesta spec, D350 e D356 foram aprovadas em 2026-11-26; D348, D349, D351–D355 e D357 foram aprovadas em 2026-11-28. Não há decisão aberta.

---

## 4. Decisões propostas

### D348 — Escopo visual dos dois documentos [A]

O PDF comercial recebe o tratamento completo de marca (logo, paleta, tipografia, cartão de total). A ordem de produção recebe tratamento **funcional**: legível, hierárquico e econômico em impressão P&B, sem logo nem identidade do negócio, respeitando D169/D171.

**Motivo:** o PDF comercial é peça de venda ao cliente; a ordem de produção é instrução de confecção. Tratar os dois com o mesmo peso visual contradiz a finalidade de cada um e as regras de conteúdo já aprovadas.

### D349 — Tema e primitivas no renderer [A]

Criar `document-theme.ts` em `infrastructure/documents/` com tokens de cor, espaçamento e escala tipográfica, e helpers pequenos no próprio renderer (faixa de cabeçalho, título de seção, painel, cartão de destaque, linha zebrada, rodapé).

- Sem motor de layout genérico, sem template engine e sem novas abstrações de domínio.
- `DocumentWriter` e `wrapText` mantêm a responsabilidade de cursor, quebra de linha e paginação; o comportamento testado em `pdf-lib-quote-document-renderer.spec.ts:198-228` permanece.
- Tokens em RGB derivados da direção visual da Fase 11 (`11-frontend-visual.md:168-190`):

| Token | Hex | RGB (`rgb()`) | Uso no PDF |
|---|---|---|---|
| `brand.navy` | `#203864` | 0.125, 0.220, 0.392 | títulos, texto de destaque, cartão do total |
| `brand.orange` | `#EC7C30` | 0.925, 0.486, 0.188 | acentos e filetes; **nunca texto de corpo sobre branco** |
| `brand.navyTint` | `#E9EDF3` | 0.914, 0.929, 0.953 | painel do cliente, cabeçalho de tabela |
| `brand.orangeTint` | `#FBEEE5` | 0.984, 0.933, 0.898 | realce pontual, se necessário |
| `surface.canvas` | `#F9F7F6` | 0.976, 0.969, 0.965 | fundo alternado de tabela |
| `text.primary` | `#1E2433` | 0.118, 0.141, 0.200 | corpo |
| `text.secondary` | `#5F6470` | 0.373, 0.392, 0.439 | rótulos auxiliares, metadados |
| `text.inverse` | `#FFFFFF` | 1, 1, 1 | texto sobre navy |
| `border.default` | `#E3DEDA` | 0.890, 0.871, 0.855 | filetes e bordas de tabela |

**Risco aceito:** PDF não é gerenciado por perfil de cor; os valores são aproximações RGB para tela e impressão doméstica. Não há Pantone/CMYK oficial (fato registrado em `11-frontend-visual.md` §2.2).

### D350 — Tipografia dos documentos [A]

| Alternativa | Avaliação |
|---|---|
| **A.** Manter `Helvetica`/`Helvetica-Bold` (D149) | Zero dependência e zero asset novo; hierarquia por tamanho, peso, cor e espaço. Não reproduz a tipografia da marca. |
| **B.** Embutir `Montserrat` (corpo) e `Playfair Display` (títulos) | Fiel à direção visual da Fase 11 (`11-frontend-visual.md:274-286`); exige `@pdf-lib/fontkit` (versão exata), dois TTFs versionados em `assets/fonts/`, ajuste do `nest-cli.json` (hoje copia apenas `*.png`) e arquivo de licença OFL. Aumenta o PDF e mantém a geração em memória. |

**Decisão aprovada em 2026-11-26:** B — embutir `Montserrat` no corpo e `Playfair Display` nos títulos, por fidelidade à direção visual da Fase 11. A implementação deve normalizar `U+00A0`, testar acentos (D149/D200) e validar que nenhum caractere do texto pt-BR falha.

**Consequências de B:** `@pdf-lib/fontkit` entra com versão exata; os TTFs são versionados em `assets/fonts/` com o arquivo de licença OFL; o `nest-cli.json` passa a copiar `assets/**/*`; D149 (`Helvetica`) permanece apenas como fallback. A substituição deve ser registrada de forma explícita em `08-documentos.md` e nesta spec.

### D351 — Cabeçalho e logo [A]

- A logo é um asset fixo versionado em `backend/src/modules/orcamentos/infrastructure/documents/assets/logo.png` (D150), sem upload. O PNG fornecido em 2026-11-28 (2075 × 743, RGBA, laranja sobre transparente) foi incorporado ao repositório.
- O lockup é **vertical empilhado** (símbolo, wordmark e tagline) em canvas largo; não existe versão horizontal nem versão inversa com transparência.
- Cabeçalho: logo à esquerda com largura máxima de 120 pt (altura proporcional de aproximadamente 43 pt, dentro do limite de 64 pt), "ORÇAMENTO" e o número à direita, filete laranja de 2 pt separando o cabeçalho do corpo.
- **Não** usar faixa de fundo navy atrás da logo: sem a versão inversa oficial, a marca ficaria ilegível ou recolorida, o que `11-frontend-visual.md` §11.5 proíbe.
- A tagline embutida no lockup é marca, não texto de interface; não repetir "Cortinas Personalizadas" em outro ponto do documento.

### D352 — Composição do PDF comercial [A]

A ordem dos blocos permanece a de D159. Nenhum dado novo entra na projeção (D158/D160–D168). Composição proposta:

```text
┌────────────────────────────────────────────────────┐
│  [logo 120×64]                     ORÇAMENTO        │
│                                    Nº ORC-2026-001  │
│  ══════════════════════════════════════════════════ │  filete laranja 2pt
│  Cortinando · (11) 99999-9999 · contato@...         │  identidade 8,5pt
│                                                     │
│  ┌ CLIENTE ────────────────────────────────────┐   │  painel navy-tint
│  │  Maria Silva                                 │   │  nome 11pt bold
│  │  (11) 98888-7777                             │   │  telefone 10pt
│  └──────────────────────────────────────────────┘   │
│                                                     │
│  SERVIÇOS                                           │  rótulo navy 9pt
│  ───────────────                                    │  filete laranja 1pt
│  SALA                                               │  ambiente 10pt bold navy
│    Janela principal · Cortina sob medida            │  descrição 9,5pt
│  QUARTO                                             │
│    Cortina sob medida                               │
│                                                     │
│  ┌──────────────────────────────────────────────┐   │  cartão navy
│  │  VALOR TOTAL DO SERVIÇO      R$ 12.345,67    │   │  rótulo 9pt / valor 18pt
│  └──────────────────────────────────────────────┘   │  barra laranja 3pt à esquerda
│                                                     │
│          Orçamento válido até: 19/11/2026           │  centralizado 9pt
└────────────────────────────────────────────────────┘
```

Regras mantidas: uma linha de serviço por cortina (D161), sem preço/medida/material/quantidade; total apenas consolidado (D163/D168); validade apenas como data exata (D164); campos opcionais vazios não geram rótulo nem espaço reservado (D166); nenhum dado proibido (D167).

**Ponto para validação:** o agrupamento visual por ambiente (ambiente como subtítulo, cortinas abaixo) é apenas apresentação de uma linha por cortina e preserva a ordem do aggregate; se aprovado, registrar no fechamento da task. Não altera D161.

### D353 — Composição da ordem de produção [A]

- Título "ORDEM DE PRODUÇÃO" em navy, número do orçamento como subtítulo.
- Tabela com cabeçalho em `brand.navyTint` e texto navy, linhas alternadas em `surface.canvas`, bordas `border.default`.
- Cabeçalho da tabela repetido na quebra de página (D152).
- Sem logo, identidade do negócio, cliente, preço ou qualquer dado proibido (D169/D171).
- Legibilidade em impressão P&B prevalece sobre estética: nenhum preenchimento escuro em áreas grandes.

### D354 — Rodapé e paginação [A]

- Rodapé 8pt em `text.secondary`: número do orçamento à esquerda, "Página N" à direita.
- Manter contagem simples ("Página N"), sem "N de M", para não introduzir uma segunda passagem pelo documento (D152 já registrou essa escolha).
- O número no rodapé é repetição de conteúdo já autorizado, útil em páginas separadas.

### D355 — Limites de conteúdo [F]

A reformulação visual não adiciona, remove ou reordena conteúdo:

- D159 permanece: cabeçalho → identidade → cliente → serviços → total → validade;
- D160–D168 e D169–D173 permanecem integralmente;
- proibido introduzir data de emissão, endereço do negócio, subtotal, desconto itemizado, preço por cortina, medidas ou material no PDF comercial;
- proibido introduzir cliente, identidade, logo ou preço na ordem de produção.

### D356 — Novo prefixo do número comercial [A]

| Alternativa | Exemplo | Prós | Contras |
|---|---|---|---|
| **A. `ORC`** (aprovada) | `ORC-2026-001` | diff mínimo (remove o cedilha); ASCII puro; mesmo comprimento de 3 caracteres; sem risco de normalização em Excel/CSV/e-mail; mantém alinhamento de tabelas e PDF | perde a associação explícita à palavra "orçamento" |
| **B. `CORT`** | `CORT-2026-001` | remete à Cortinando; ASCII puro; identidade de marca | 4 caracteres; amplia o diff em exemplos, testes e larguras; pode ser confundido com "cortina" |
| **C. Outro** | a definir | — | exige justificativa e registro de decisão |

**Decisão aprovada em 2026-11-26:** A (`ORC`), pelo menor raio de impacto e por ser ASCII puro. O prefixo não tem semântica de negócio além de identificação e busca.

Regras que **não** mudam: sequencial anual, reinício por ano, nunca reutilizado, lacunas aceitáveis, padding mínimo de 3 dígitos, ano comercial em `America/Sao_Paulo`, mesmo número em todo o ciclo.

### D357 — Números existentes [A]

| Alternativa | Avaliação |
|---|---|
| **A. Migração de dados** | `UPDATE quotes SET quote_number = ...` e atualização de `quote_history.details->>'quoteNumber'` para o novo prefixo, em migração Prisma somente de dados. Mantém o mapper (`QuoteNumber.parse`) capaz de carregar todas as linhas e preserva a consistência entre orçamento e histórico. Reproduzível e documentada. |
| **B. Descartar os dados de teste** (aprovada) | Não há deploy de produção (Fase 12 pendente); os bancos de desenvolvimento e homologação contêm apenas dados de teste e podem ser recriados. Mais simples, sem migração de dados nem backfill. |
| **C. Manter prefixos mistos** | Rejeitada: viola o formato canônico e o invariante de unicidade/parse. |

**Decisão aprovada em 2026-11-28:** B. Os bancos de desenvolvimento e homologação contêm apenas dados de teste e podem ser apagados; não haverá backfill. A recriação é uma etapa operacional registrada em NUMERO-03, não uma migração versionada. Risco aceito: qualquer banco com prefixo antigo que não seja recriado deixará de carregar orçamentos pelo mapper.

### D358 — Atualização das fontes normativas [F]

Antes do NUMERO-02, atualizar de forma explícita:

- `PROJECT_SPEC.md` §4.3 (formato e exemplo) e §10.2 (exemplo conceitual `ORÇAMENTO Nº ORC-2026-001`);
- `ARCHITECTURE.md:677` e `:1088`;
- `04-orcamentos.md` D81, D82, exemplos `:195-215`, `:1548-1565` e o exemplo de histórico `:659`;
- nota de substituição indicando que D81/D82 foram revistas por decisão do produto em 2026-11-26;
- esta spec.

Documentos de auditoria permanecem como registro histórico e não são reescritos.

---

## 5. Tasks

### 5.1 Identidade visual dos documentos

| Task | Objetivo e dependências | Critério de conclusão |
|---|---|---|
| **DOCVIS-01 — Validação e fechamento das decisões visuais (CONCLUÍDA em 2026-11-28)** | Validar D348–D355, incluindo composição visual (D352/D353) e disponibilidade do PNG da logo (D351); D350 já está aprovada. Sem código. | Decisões visuais aprovadas e promovidas a `[A]`; asset incorporado ao repositório. |
| **DOCVIS-02 — Tema e primitivas de layout (CONCLUÍDA em 2026-11-28)** | Criar `document-theme.ts` e os helpers de layout no renderer; preservar `DocumentWriter`, `wrapText` e paginação. | Concluída: tokens, fontes Montserrat/Playfair via `@pdf-lib/fontkit`, loader e cópia no build; testes de quebra e paginação preservados. |
| **DOCVIS-03 — PDF comercial (CONCLUÍDA em 2026-11-28)** | Aplicar D352 mantendo D159/D160–D168. | Concluída: testes de conteúdo e sentinelas verdes; ordem dos blocos preservada; acentos e pt-BR verificados; fixture base continua em uma página. |
| **DOCVIS-04 — Ordem de produção (CONCLUÍDA em 2026-11-28)** | Aplicar D353 mantendo D169/D171. | Concluída: testes de conteúdo verdes; nenhum dado proibido; cabeçalho repetido na quebra de página; tabela legível em P&B. |
| **DOCVIS-05 — Regressão e aceitação visual** | Gates completos, PDFs de amostra para revisão humana, atualização de `08-documentos.md` e `14-documentos-e-numeracao.md`. Gates e docs concluídos em 2026-11-28; falta a aceitação visual humana. | `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e` verdes; aceitação visual registrada com o PNG real; docs atualizados. |

### 5.2 Prefixo do número comercial

| Task | Objetivo e dependências | Critério de conclusão |
|---|---|---|
| **NUMERO-01 — Decisão e atualização das fontes (CONCLUÍDA em 2026-11-28)** | Registrar D356 (`ORC`) e D357 (recriar dados de teste) e executar D358. | `PROJECT_SPEC.md` §4.3/§10.2, `ARCHITECTURE.md` §12 e D81/D82 atualizados; prefixo `ORC` registrado; nota de substituição presente. |
| **NUMERO-02 — Domínio e testes (CONCLUÍDA em 2026-11-28)** | Atualizar `quote-number.ts` (regex e formatação) e os testes de formato (`quote-number.spec.ts`, `quote-domain-regression.spec.ts`, regex E2E e fixtures sensíveis ao formato). Depende de NUMERO-01. | Concluída: build, lint, 96 arquivos/1095 testes e 10 arquivos/86 E2E verdes em PostgreSQL local; nenhuma regra de numeração alterada; busca e frontend inalterados. |
| **NUMERO-03 — Dados de teste e regressão (CONCLUÍDA em 2026-11-28)** | Aplicar D357: recriar os bancos de desenvolvimento e homologação, rodar E2E e atualizar a documentação de fechamento. | Concluída: banco local limpo, homologação recriada, 86 E2E verdes e `prisma migrate status` limpo. |

---

## 6. Dependências e ordem recomendada

1. **NUMERO-01 → NUMERO-02 → NUMERO-03** primeiro: é a mudança menor e mecânica, evita reescrever exemplos de número duas vezes (testes do renderer e documentação).
2. **DOCVIS-01** em paralelo à decisão do prefixo, quando o PNG da logo e a tipografia estiverem definidos.
3. **DOCVIS-02 → DOCVIS-03/DOCVIS-04 → DOCVIS-05** em seguida.
4. A iniciativa inteira precede a Fase 12 — Hardening e entrega.

Não há dependência técnica entre NUMERO e DOCVIS além dos arquivos de teste/documentação compartilhados; se executadas em paralelo, coordenar `pdf-lib-quote-document-renderer.spec.ts` e `PROJECT_SPEC.md` §10.2.

---

## 7. Riscos e cuidados

| Risco | Mitigação |
|---|---|
| Tipografia embutida adicionar dependência/asset e falhar em caracteres pt-BR | D350 explícita; versões fixas; teste com acentos e `U+00A0` normalizado; fallback Helvetica registrado |
| Logo vertical reduzir o espaço do cabeçalho | Limitar a 120 × 64 pt; testar com fixture real; nunca recolorir nem inventar versão inversa |
| Testes de layout travarem página única (`pdf-lib-quote-document-renderer.spec.ts:90`) | Ajuste deliberado e documentado, sem afrouxar testes de conteúdo proibido |
| Prefixo antigo em linhas persistidas quebrar `QuoteNumber.parse` | NUMERO-03 obrigatório na mesma entrega do NUMERO-02: bancos de dev e homologação recriados (D357) |
| Dados de teste perdidos na recriação dos bancos | Risco aceito por D357; não há produção e só existem dados de teste em dev/homologação |
| Laranja como texto de corpo ter contraste insuficiente | Laranja apenas em filetes, barras e acentos; texto sempre navy/primário |
| Impressão P&B da ordem de produção perder hierarquia | Contraste por peso e filetes, não por cor |

---

## 8. Testes e gates

- Unitários: `quote-number.spec.ts`, `quote-domain-regression.spec.ts`, `quote.mapper.spec.ts`, renderer (`pdf-lib-quote-document-renderer.spec.ts`) e conteúdo (`pdf-content.spec.ts` com sentinelas).
- Integração/E2E: `backend/test/orcamentos.e2e-spec.ts` (regex do número) e `backend/test/documentos.e2e-spec.ts`.
- Regressão financeira: `backend/test/financial-composition-regression.e2e-spec.ts` deve continuar verde sem alteração de contrato.
- Gates backend: `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `npx prisma validate`, `npx prisma migrate status`.
- Frontend: nenhuma alteração prevista; se fixtures forem tocadas, rodar `pnpm typecheck`, `pnpm lint`, `pnpm test` e `pnpm build`.
- Aceitação visual: revisão humana de PDFs de amostra com o PNG real da logo.

---

## 9. Decisões abertas

| Decisão | Status |
|---|---|
| D348, D349, D352–D355 | Aprovadas em 2026-11-28: escopo visual, tema, composição dos dois documentos e rodapé. |
| D350 | **Aprovada em 2026-11-26:** Montserrat + Playfair Display (B). |
| D351 | **Aprovada em 2026-11-28:** PNG fornecido e incorporado; cabeçalho com logo à esquerda. |
| D356 | **Aprovada em 2026-11-26:** `ORC`. |
| D357 | **Aprovada em 2026-11-28:** recriar os dados de teste de dev e homologação; sem backfill. |

Nenhuma decisão aberta. NUMERO-01..03 e DOCVIS-01..04 concluídas; DOCVIS-05 aguarda aceitação visual.

---

## 10. Fechamento

**Fechamento parcial (2026-11-28):** NUMERO-01..03 e DOCVIS-01..04 concluídas.

- **Gates:** `pnpm build`, `pnpm lint`, `pnpm test` (97 arquivos, 1097 testes), `pnpm test:e2e` (10 arquivos, 86 testes), `npx prisma validate` e `npx prisma migrate status` aprovados em PostgreSQL local.
- **Dados:** banco local limpo e homologação recriada (D357); nenhuma linha com prefixo antigo.
- **Visual:** PDFs de amostra gerados com o PNG real da logo; composição aprovada em 2026-11-28 (D352/D353).
- **Pendente:** aceitação visual humana do resultado renderizado (DOCVIS-05).
