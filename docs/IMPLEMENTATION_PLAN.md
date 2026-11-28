# IMPLEMENTATION PLAN — Sistema de Gestão de Orçamentos para Consultoria de Cortinas

**Status:** ativo  
**Fontes de verdade:** `PROJECT_SPEC.md` (funcional) e `ARCHITECTURE.md` (técnica)  
**Objetivo:** definir ordem de implementação, dependências, entregáveis e critérios de pronto para desenvolvimento assistido por Codex/agentes.

---

## 1. Regras para execução por agentes

1. `PROJECT_SPEC.md` é a fonte de verdade para comportamento e regras de negócio.
2. `ARCHITECTURE.md` é a fonte de verdade para decisões técnicas e limites arquiteturais.
3. Este documento define **ordem e decomposição do trabalho**, não substitui os dois documentos acima.
4. Cada task deve ser concluída com testes compatíveis com seu risco antes de avançar.
5. Não alterar requisitos, regras de negócio ou arquitetura silenciosamente.
6. Quando uma task revelar ambiguidade real, registrar a dúvida e interromper a decisão arquitetural específica em vez de inventar comportamento.
7. Evitar abstrações não previstas ou não justificadas pelo domínio.
8. Mudanças relevantes devem atualizar a documentação correspondente no mesmo PR/commit.

---

## 2. Estado atual do projeto

**Data da reconciliação:** 2026-10-20 (PLAN-01).

**Método:** conferência das fases contra código, schema, migrations, testes e specs de desenvolvimento; os documentos de fechamento foram usados como pista, não como prova isolada.

### 2.1 Já concluído

- [x] Projeto backend NestJS criado.
- [x] Projeto frontend React + Vite + TypeScript criado.
- [x] `docker-compose` de desenvolvimento configurado.
- [x] PostgreSQL de desenvolvimento disponível via Docker.
- [x] `PROJECT_SPEC.md` consolidado.
- [x] `ARCHITECTURE.md` consolidado.
- [x] Fase 1 — Persistência e fundação técnica.
- [x] Fase 2 — Autenticação e sessão.
- [x] Fase 3 — Clientes.
- [x] Fases 4–7 — Núcleo de Orçamento (domínio, rascunho/edição, ciclo de vida/histórico e instalação), absorvidas pela spec consolidada `docs/development/04-orcamentos.md` e encerradas em 2026-10-20 (ORCAMENTO-48).

### 2.2 Próxima etapa

A numeração histórica das fases é preservada; a ordem de execução recomendada está em §2.7.

- [x] Fase 10 — Dados do Negócio.
- [x] Fase 8 — Documentos.
- [x] Fase 9 — Dashboard e consultas operacionais restantes.
- [x] Fase 11 — Frontend (concluída em 2026-10-21; fechamento em `11-frontend.md`, FRONTEND-32).
- [ ] Fase 12 — Hardening e entrega.

**Próxima task esperada:** concluir NUMERO-03 com a recriação da base de homologação e, em seguida, executar DOCVIS-02..05; depois, abrir a Fase 12 — Hardening e entrega, em rodada própria.

A Fase 9 foi concluída em 2026-10-20: `docs/development/09-queries-dashboard.md` registra DASHBOARD-03 a DASHBOARD-11, os gates finais e o fechamento na seção 19. A Fase 11 foi fechada em 2026-10-21; a próxima etapa planejada é a iniciativa complementar de identidade dos documentos e número comercial, seguida da Fase 12, em rodada própria.

A iniciativa complementar **Unificação da composição financeira** foi incorporada à seção 3 sem reclassificar as fases concluídas. UFIN-01 a UFIN-07 estão concluídas e a iniciativa está encerrada. Com isso, a próxima etapa planejada do projeto passou a ser a iniciativa complementar de identidade dos documentos e número comercial, seguida da Fase 12 — Hardening e entrega, em rodada própria.

A iniciativa complementar **Valor do tecido no bloco da cortina** foi concluída em 2026-11-26 (TECIDO-01 a TECIDO-03) e não reclassifica fases anteriores. Ela completa o requisito de `PROJECT_SPEC.md` §2.3/§7.3 que não fazia parte da UFIN e estava implementado apenas parcialmente na Fase 11. A Fase 12 permanece a fase funcional seguinte, após a iniciativa complementar de identidade dos documentos e número comercial registrada em §3.

### 2.3 Classificação das fases

| Fase | Estado anterior no plano | Estado real | Motivo/evidência |
|---|---|---|---|
| 1 — Persistência e fundação técnica | Todos os itens `[ ]` | **CONCLUÍDA** | `01-prisma-foundation.md` concluída em 2026-10-18; models em `backend/prisma/schema.prisma`; migration inicial `20261018024309_init`; `PrismaService` com adapter PostgreSQL; seed administrativo em `backend/prisma/seed.ts`. A migration posterior de unicidade de `taxId` pertence à Fase 3. |
| 2 — Autenticação e sessão | Todos os itens `[x]` | **CONCLUÍDA** | `02-auth.md` registra AUTH-01 a AUTH-19 concluídas em 2026-10-18; módulo `auth/` completo; rotas `/auth/login`, `/auth/me` e `/auth/logout`; E2E em `backend/test/auth.e2e-spec.ts`. |
| 3 — Clientes | Todos os itens `[x]` | **CONCLUÍDA** | CLIENTES-04 a CLIENTES-22 foram implementadas em `backend/src/modules/clientes/` com testes unitários, de integração e E2E; CLIENTES-23/24 fizeram a revisão semântica, os reparos e o fechamento (commit `02a4a3c`). |
| 4 — Núcleo de Orçamento | Todos os itens `[x]` | **ABSORVIDA POR OUTRA FASE** (trabalho concluído) | Implementação consolidada em `04-orcamentos.md` (D76–D95); aggregate, entidades internas e VOs em `backend/src/modules/orcamentos/domain/`. |
| 5 — Rascunho, numeração e edição | Todos os itens `[x]` | **ABSORVIDA POR OUTRA FASE** (trabalho concluído) | `04-orcamentos.md` (D79–D95, D110–D117, D119); criação, edição, numeração anual e exclusão de rascunho implementadas e testadas. |
| 6 — Ciclo de vida e histórico | Todos os itens `[x]` | **ABSORVIDA POR OUTRA FASE** (trabalho concluído) | `04-orcamentos.md` (D96–D109, D119); 12 use cases de escrita, máquina de estados e histórico transacional cobertos por testes. |
| 7 — Instalação | Todos os itens `[x]` | **ABSORVIDA POR OUTRA FASE** (trabalho concluído) | `04-orcamentos.md` (D104–D107); agendamento, alteração, remoção, bloqueio de conclusão e instalação atrasada implementados. |
| 8 — Documentos | Todos os itens `[x]` | **CONCLUÍDA** | `08-documentos.md` (D143–D209; DOCUMENTOS-03 a -21); projeções fechadas, use cases, renderers `pdf-lib` restritos à Infrastructure, rotas `GET /orcamentos/:id/pdf` e `GET /orcamentos/:id/ordem-producao`, histórico append-only, testes unitários, de conteúdo, integração e E2E. Gates finais: build, lint, 1066 testes unitários, 80 E2E, `prisma validate` e `migrate status`. Pendência exclusivamente visual do PNG da logo (D150). |
| 9 — Consultas e dashboard | Todos os itens `[x]` | **CONCLUÍDA** | `09-queries-dashboard.md` (D210–D259; DASHBOARD-03 a DASHBOARD-11) concluída em 2026-10-20. Consultas básicas herdadas de `04-orcamentos.md` (D113) e `GET /dashboard` com cinco contadores e três listas operacionais; read model, query, repositório Prisma, DTO, mapper, rota e testes unitários, de integração e E2E. Gates finais: build, lint, 1091 testes unitários, 83 E2E, `prisma validate` e `migrate status`. |
| 10 — Dados do negócio | Todos os itens `[x]` | **CONCLUÍDA** | `10-dados-negocio.md` (D125–D142); módulo `backend/src/modules/dados-do-negocio/` com store Prisma, query, use case, DTOs, controller `GET`/`PUT /dados-do-negocio`, testes unitários, integração e E2E (DADOS-DO-NEGOCIO-03 a -12). |
| 11 — Frontend | Tasks FRONTEND-03 a FRONTEND-32 concluídas | **CONCLUÍDA** | `docs/development/11-frontend.md` registra decisões, execução e auditoria final. `frontend/src` contém SPA React/TypeScript por feature para Auth, Clientes, Orçamentos, Documentos, Dashboard e Dados do Negócio. FRONTEND-32 verificou contratos, arquitetura, decisões, direção visual e gates: typecheck, lint, 52 arquivos/702 testes, build e `git diff --check`. Build mantém aviso não bloqueante de chunk acima de 500 kB. |
| 12 — Hardening e entrega | Todos os itens `[ ]` | **PENDENTE** | Existe baseline de Auth (CSRF, rate limiting, cookie) e cobertura E2E do backend; revisão de segurança, produção, `trust proxy`, HTTPS, deploy, backup e smoke tests continuam pendentes. FRONTEND-32 não iniciou esta fase. |

### 2.4 Rastreabilidade das fases absorvidas

| Fase antiga | Objetivo original | Estado | Absorvida por | Evidência | Pendências restantes |
|---|---|---|---|---|---|
| Fase 4 — Núcleo de Orçamento | Implementar o modelo de domínio antes dos fluxos HTTP completos. | CONCLUÍDA | `04-orcamentos.md` (D76–D95) | `domain/entities/quote.ts`, `curtain.ts`, `financial-item.ts`; VOs `money`, `quote-number`, `installation-address`, `discount`; specs unitárias do domínio. | Nenhuma nesta fase. PDF, ordem de produção e dashboard pertencem às Fases 8 e 9. |
| Fase 5 — Rascunho, numeração e edição | Permitir a criação real do orçamento e sua edição enquanto permitido. | CONCLUÍDA | `04-orcamentos.md` (D79–D95, D110–D117, D119) | `CreateQuoteFromCustomerUseCase`, `UpdateQuoteUseCase`, `DeleteDraftQuoteUseCase`, `PrismaQuoteSequence`; 16 rotas no `OrcamentosController`; testes de integração e E2E. | Nenhuma nesta fase. Paginação e optimistic locking estão fora do MVP (D113, D120). |
| Fase 6 — Ciclo de vida e histórico | Implementar as transições de negócio com consistência transacional. | CONCLUÍDA | `04-orcamentos.md` (D96–D109, D119) | Use cases de envio, confirmação, reabertura, renovação, cancelamento, produção e conclusão; `quote-state-machine.spec.ts`; testes de transação e rollback de histórico. | Eventos de PDF/ordem de produção não eram emitidos na Fase 6; a emissão foi implementada na Fase 8, concluída em 2026-10-20. |
| Fase 7 — Instalação | Completar o fluxo operacional após confirmação. | CONCLUÍDA | `04-orcamentos.md` (D104–D107) | `ScheduleInstallationUseCase`, `RemoveInstallationUseCase`, `CompleteServiceUseCase`; testes de instalação e de conclusão bloqueada por instalação futura. | Listas operacionais de instalação pertencem à Fase 9. |
| Fase 9 — Consultas e dashboard | Implementar leitura eficiente sem reconstruir aggregates desnecessariamente. | CONCLUÍDA | `04-orcamentos.md` (D113); `09-queries-dashboard.md` (D210–D259) | `SearchQuotesQuery`, `GetQuoteQuery`, `ListCustomerQuotesQuery`, `ListQuoteHistoryQuery`; `GET /orcamentos?search=&status=`; filtro virtual `EXPIRED` e separação de enviados válidos; `GET /dashboard` com contadores e listas operacionais. | Nenhuma. |

### 2.5 Itens realmente pendentes

| Fase | Itens pendentes |
|---|---|
| 8 — Documentos | Nenhum item funcional pendente. Permanece apenas a pendência visual do PNG real da logo (D150); o PDF é gerado sem logo e sem imagem substituta. |
| 9 — Dashboard e consultas operacionais | Nenhum item funcional pendente. Fase concluída em 2026-10-20. |
| 11 — Frontend | Nenhum item funcional pendente. Fase concluída em 2026-10-21 (FRONTEND-32). |
| 12 — Hardening e entrega | E2E dos fluxos críticos; revisão de autorização/autenticação; revisão CSRF/XSS/logging; validação de dados sensíveis na ordem de produção; revisão de índices e queries; backup; configuração de produção; `trust proxy` com hops confiáveis; HTTPS; deploy; smoke tests pós-deploy. |

### 2.6 Matriz de dependências

| Próxima fase | Depende de | Já disponível? | Bloqueio |
|---|---|---|---|
| Dados do Negócio (Fase 10) | Fase 1 (Prisma), `AuthGuard`, model/tabela `BusinessData` | Sim: módulo, store, query, use case, DTOs, `GET`/`PUT /dados-do-negocio` e testes implementados. | Nenhum. Fase concluída em 2026-10-20. |
| PDF comercial (Fase 8) | Fase 10 (identidade do negócio), aggregate e queries de Orçamento, enum de histórico | Sim: projeção, consulta de contato, use case, renderer e rota implementados e testados. Fase 8 concluída em 2026-10-20. | Nenhum bloqueio funcional. Pendência visual do PNG da logo (D150). |
| Ordem de produção (Fase 8) | Aggregate de Orçamento, status `CONFIRMED`/`IN_PRODUCTION`/`COMPLETED`, dados técnicos da cortina, enum de histórico | Sim: projeção, use case, renderer e rota implementados e testados, sem `ProductionOrder` por decisão de arquitetura. Fase 8 concluída em 2026-10-20. | Nenhum. |
| Dashboard (Fase 9) | `QuoteStatus`, condições derivadas `EXPIRED`/instalação atrasada, `scheduledInstallationAt`, queries de leitura | Sim: read model, query, repositório Prisma, DTO, mapper e `GET /dashboard` implementados e testados. Fase concluída em 2026-10-20. | Nenhum. |
| Frontend (Fase 11) | Contratos HTTP de Auth, Clientes, Orçamento, Documentos, Dashboard e Dados do Negócio | Sim; Fase 11 concluída em 2026-10-21. | Nenhum bloqueio funcional. Evidência em `docs/development/11-frontend.md`, FRONTEND-32. |
| Hardening e entrega (Fase 12) | Escopo funcional completo (Fases 8–11), topologia de produção, decisões de backup e hosting | Parcialmente: Fases 8–11 concluídas; Auth, CSRF, rate limiting, cookie, migrations e testes E2E existem. | Definição de hosting/topologia/backup (`ARCHITECTURE.md` §20 e §22); número de hops confiáveis para `trust proxy`. |

### 2.7 Ordem de execução recomendada

| Ordem | Fase | Justificativa |
|---|---|---|
| 1 | Fase 10 — Dados do Negócio | O PDF comercial exige a identidade do negócio (`PROJECT_SPEC` §10.2). O schema/tabela já existem; é a menor dependência pendente e não depende de documentos. **Concluída em 2026-10-20.** |
| 2 | Fase 8 — Documentos | O PDF comercial consome os dados da Fase 10; a ordem de produção depende apenas do núcleo de Orçamento. Ambos são gerados sob demanda e não persistidos (`ARCHITECTURE.md` §16). **Concluída em 2026-10-20.** |
| 3 | Fase 9 — Dashboard e consultas restantes | Lê dados já produzidos pelo núcleo de Orçamento e não depende de documentos. A posição após a Fase 8 segue a ordem de entrega definida neste plano; não há dependência técnica. **Concluída em 2026-10-20.** |
| 4 | Fase 11 — Frontend | Deve ser construído sobre contratos backend estáveis, incluindo documentos, dashboard e dados do negócio. **Concluída em 2026-10-21.** |
| 5 | Iniciativa complementar — Identidade dos documentos e número comercial | Reformulação visual dos PDFs e mudança do prefixo do número comercial; decisões aprovadas em 2026-11-26/2026-11-28, implementação em andamento. |
| 6 | Fase 12 — Hardening e entrega | Revisão final, configuração de produção, backup, deploy e smoke tests exigem o escopo funcional e o frontend concluídos. |

Esta ordem não conflita com `PROJECT_SPEC` nem com `ARCHITECTURE`: as fontes não fixam sequência de implementação, e a antecipação da Fase 10 apenas satisfaz a exigência de identidade do negócio no PDF. A numeração histórica das fases permanece inalterada.

### 2.8 Dívidas técnicas e inconsistências documentais registradas

**Dívidas técnicas já registradas** (detalhes em `04-orcamentos.md`, seção “Fechamento da fase”):

- D112 não lista o método transacional `mutate`; o comportamento é autorizado por D119.
- A mensagem fixa de `QuoteValidationError` também acompanha violações de faixa monetária (`TOTAL_OUT_OF_RANGE`).
- A projeção resumida de D113 duplica as fórmulas de D91/D93 em SQL por decisão explícita.
- O risco de sobrescrita em edições simultâneas é aceito em D120 (last-write-wins).

**Inconsistências documentais encontradas nesta reconciliação:**

- `docs/development/03-clientes.md` está atualizado com o fechamento da Fase 3 (CLIENTES-01 a CLIENTES-24 concluídas).
- As specs `08-documentos.md`, `09-queries-dashboard.md` e `10-dados-negocio.md` foram criadas e concluídas em 2026-10-20; `11-frontend.md` foi concluída em 2026-10-21 e `13-cortina-valor-tecido.md` em 2026-11-26. A spec `12-hardening-deploy.md` ainda não existe; a referência da Fase 12 permanece marcada como “a criar na abertura da fase”. A spec `14-documentos-e-numeracao.md` foi criada como proposta em 2026-11-26 e aguarda validação.
- O plano anterior previa specs de `04-orcamento-domain.md` a `09-queries-dashboard.md`; a implementação consolidou as Fases 4–7 em `04-orcamentos.md`, e as referências correspondentes já foram ajustadas em ORCAMENTO-48.

---

## 3. Ordem de implementação

### Fase 1 — Persistência e fundação técnica

**Estado:** CONCLUÍDA (2026-10-18).

**Objetivo:** estabelecer o modelo de persistência coerente com os aggregates e preparar a infraestrutura mínima do backend.

- [x] Definir schema Prisma inicial.
- [x] Modelar `User`, `Cliente`, `Orcamento`, `Cortina`, componentes financeiros, adicionais gerais, histórico e sequência anual.
- [x] Definir tipos `Decimal`/inteiros conforme `ARCHITECTURE.md`.
- [x] Criar primeira migration coerente com o modelo aprovado.
- [x] Configurar/validar `PrismaService`.
- [x] Criar seed mínimo para usuário administrativo, se adotado.
- [x] Validar conexão e migrations em ambiente limpo.

**Spec:** `docs/development/01-prisma-foundation.md`

---

### Fase 2 — Autenticação e sessão

**Estado:** CONCLUÍDA (2026-10-18).

**Objetivo:** proteger toda a aplicação antes de implementar dados reais do negócio.

- [x] Modelar usuário administrativo.
- [x] Implementar hash seguro de senha.
- [x] Implementar login.
- [x] Implementar sessão server-side.
- [x] Configurar cookie seguro.
- [x] Implementar guard das rotas privadas.
- [x] Implementar logout/invalidação de sessão.
- [x] Implementar `/auth/me`.
- [x] Adicionar rate limiting no login.
- [x] Adicionar proteção CSRF nas operações mutáveis.

**Spec:** `docs/development/02-auth.md`

---

### Fase 3 — Clientes

**Estado:** CONCLUÍDA.

**Objetivo:** implementar o aggregate `Cliente` e disponibilizar o primeiro fluxo de negócio completo.

- [x] Implementar entidade de domínio `Cliente`.
- [x] Implementar `ClienteRepository`.
- [x] Implementar mapper Domain ↔ Prisma.
- [x] Criar cliente.
- [x] Buscar cliente por ID.
- [x] Listar/buscar clientes por nome.
- [x] Atualizar cliente.
- [x] Implementar soft delete.
- [x] Garantir associação histórica dos orçamentos após soft delete.

**Spec:** `docs/development/03-clientes.md`

---

### Fase 4 — Núcleo de Orçamento

**Estado:** ABSORVIDA POR OUTRA FASE — trabalho concluído na spec consolidada de Orçamento.

> A implementação das Fases 4–7 foi consolidada em uma única development spec, `docs/development/04-orcamentos.md` (D76–D124), e encerrada em 2026-10-20 (ORCAMENTO-48). A numeração original é mantida apenas para rastreabilidade; não há trabalho pendente nestas fases.

**Objetivo:** implementar o modelo de domínio antes dos fluxos HTTP completos.

- [x] `Money`.
- [x] `NumeroOrcamento`.
- [x] `EnderecoInstalacao`.
- [x] `Desconto`.
- [x] `ItemFinanceiro`.
- [x] `Cortina`.
- [x] Aggregate Root `Orcamento`.
- [x] Regras de cálculo de medidas.
- [x] Regras monetárias e `HALF_UP`.
- [x] Ajuste comercial global.
- [x] Invariantes de edição e estados terminais.

**Spec:** `docs/development/04-orcamentos.md` (fases 4–7 consolidadas)

---

### Fase 5 — Rascunho, numeração e edição

**Estado:** ABSORVIDA POR OUTRA FASE — trabalho concluído na spec consolidada de Orçamento.

**Objetivo:** permitir a criação real do orçamento e sua edição enquanto permitido.

- [x] Implementar contador anual transacional.
- [x] `POST /clientes/:clienteId/orcamentos`.
- [x] Criar orçamento apenas no primeiro `Salvar rascunho`.
- [x] Adicionar/editar/remover cortinas.
- [x] Adicionar/editar/remover componentes financeiros.
- [x] Adicionar/editar/remover adicionais gerais.
- [x] Definir desconto.
- [x] Definir valor final desejado/ajuste comercial.
- [x] Definir endereço de instalação.
- [x] Excluir fisicamente apenas rascunhos.

**Spec:** `docs/development/04-orcamentos.md` (fases 4–7 consolidadas)

---

### Fase 6 — Ciclo de vida e histórico

**Estado:** ABSORVIDA POR OUTRA FASE — trabalho concluído na spec consolidada de Orçamento.

**Objetivo:** implementar as transições de negócio com consistência transacional.

- [x] Marcar como enviado.
- [x] Validar gate completo de envio.
- [x] Confirmar.
- [x] Renovar.
- [x] Reabrir.
- [x] Cancelar.
- [x] Iniciar produção.
- [x] Concluir serviço.
- [x] Persistir datas do ciclo.
- [x] Derivar `EXPIRADO`.
- [x] Registrar histórico na mesma transação das mudanças relevantes.
- [x] Agrupar alterações de uma edição em um único registro de histórico.

**Spec:** `docs/development/04-orcamentos.md` (fases 4–7 consolidadas)

---

### Fase 7 — Instalação

**Estado:** ABSORVIDA POR OUTRA FASE — trabalho concluído na spec consolidada de Orçamento.

**Objetivo:** completar o fluxo operacional após confirmação.

- [x] Agendar instalação.
- [x] Alterar instalação.
- [x] Remover instalação.
- [x] Bloquear conclusão quando houver instalação futura.
- [x] Derivar condição `Instalação atrasada`.
- [x] Registrar histórico das mudanças.

**Spec:** `docs/development/04-orcamentos.md` (fases 4–7 consolidadas)

---

### Fase 8 — Documentos

**Estado:** CONCLUÍDA em 2026-10-20.

**Objetivo:** gerar documentos sob demanda sem introduzir estado redundante.

- [x] Criar DTO/projeção do PDF comercial.
- [x] Gerar PDF comercial sob demanda.
- [x] Integrar os dados do negócio à projeção do PDF comercial (item transferido da Fase 10).
- [x] Criar DTO/projeção da ordem de produção.
- [x] Gerar ordem de produção sob demanda.
- [x] Garantir ausência de dados proibidos em cada documento.
- [x] Registrar geração no histórico.
- [x] Não persistir arquivos PDF.

**Evidência do estado atual:** `backend/src/modules/orcamentos/application/documents/` contém projeções fechadas, disponibilidade, formatadores e a porta `QuoteDocumentRenderer`; `application/use-cases/generate-commercial-pdf.use-case.ts` e `generate-production-order.use-case.ts` coordenam dados, renderização e histórico; `infrastructure/documents/` contém o renderer `pdf-lib`, o loader do asset e os testes de conteúdo; `presentation/` expõe `GET /orcamentos/:id/pdf` e `GET /orcamentos/:id/ordem-producao`; `PrismaQuoteHistoryWriter` insere os eventos `COMMERCIAL_PDF_GENERATED` e `PRODUCTION_ORDER_GENERATED`. Testes: unitários/projeções/renderer, conteúdo com parser real (`unpdf`), integração e E2E. Nenhuma tabela, aggregate, repository, cache ou arquivo PDF foi criado.

**Gates finais (2026-10-20):** build, lint, 1066 testes unitários, 80 testes E2E, `prisma validate` e `prisma migrate status` aprovados; `git diff --check` limpo.

**Pendência operacional:** o PNG real da logo (D150) não foi fornecido. O renderer funciona sem logo e não cria imagem substituta; a pendência é exclusivamente visual e não bloqueia a conclusão funcional.

**Dependência:** a geração do PDF comercial depende da Fase 10 (identidade do negócio). A ordem de produção depende apenas do núcleo de Orçamento.

**Spec:** `docs/development/08-documentos.md` (D143–D209; DOCUMENTOS-03 a DOCUMENTOS-21 concluídas em 2026-10-20).

---

### Fase 9 — Consultas e dashboard

**Estado:** CONCLUÍDA em 2026-10-20.

**Objetivo:** implementar leitura eficiente sem reconstruir aggregates desnecessariamente.

- [x] Histórico de orçamentos por cliente.
- [x] Busca por número de orçamento.
- [x] Busca por nome do cliente.
- [x] Filtros de situação.
- [x] Dashboard por status.
- [x] Separar expirados de enviados válidos.
- [x] Próximas instalações.
- [x] Instalações da semana.
- [x] Instalações atrasadas.

**Observação:** as consultas básicas foram implementadas no módulo Orçamento (`04-orcamentos.md`, D113) e herdadas sem regressão. O dashboard e as três listas operacionais foram implementados por DASHBOARD-03 a DASHBOARD-11, com `Clock` como fonte de tempo, semana civil de `America/Sao_Paulo` e condições derivadas não persistidas.

**Evidência:** `GET /dashboard` protegido por `AuthGuard`, com cinco contadores (`draft`, `sent`, `expired`, `confirmed`, `inProduction`) e as listas `upcomingInstallations`, `weeklyInstallations` e `overdueInstallations`; read model, port, `GetDashboardQuery`, `PrismaDashboardQuery`, DTO, mapper e wiring no módulo; testes unitários, de integração com PostgreSQL e E2E com tempo determinístico.

**Spec:** `docs/development/09-queries-dashboard.md` (D210–D259, DASHBOARD-03 a DASHBOARD-11; fechamento na seção 19).

---

### Fase 10 — Dados do negócio

**Estado:** CONCLUÍDA em 2026-10-20.

**Objetivo:** disponibilizar a configuração comercial usada na apresentação e nos documentos, sem upload ou gerenciamento de logo.

- [x] Consultar configuração.
- [x] Atualizar dados do negócio.
- [ ] Manter logo como asset fixo.

**Correção documental (DOCUMENTOS-21):** a marcação anterior deste item como
concluído não correspondia ao repositório. O suporte ao asset fixo foi
implementado na Fase 8 (D150), mas o PNG real nunca foi fornecido; a pendência
é exclusivamente visual e está registrada na Fase 8. O módulo de dados do
negócio permanece concluído.

**Evidência do estado atual:** módulo `backend/src/modules/dados-do-negocio/` com `DadosDoNegocioModule`, `PrismaBusinessDataStore` sobre o model `BusinessData`, `GetBusinessDataQuery`, `UpdateBusinessDataUseCase`, DTOs, mappers e `GET`/`PUT /dados-do-negocio` protegidos por `AuthGuard`. Testes unitários, um arquivo de integração serial para `business_data` e E2E em `backend/test/dados-do-negocio.e2e-spec.ts`. Gates finais: build, lint, 931 testes unitários/integração, 44 testes E2E e `prisma validate` aprovados.

**Reorganização:** o item “Integrar dados ao PDF comercial” foi transferido para a Fase 8, pois a integração pertence à geração do documento e criaria dependência circular se permanecesse aqui.

**Spec:** `docs/development/10-dados-negocio.md` (DADOS-DO-NEGOCIO-01 a -12 concluídas em 2026-10-20).

---

### Fase 11 — Frontend

**Estado:** CONCLUÍDA em 2026-10-21 após FRONTEND-32 (auditoria final, reparos e fechamento).

**Entrega:** SPA mobile-first em React, Vite e TypeScript, organizada por feature, com autenticação/sessão, Clientes e histórico, criação/edição e ciclo de vida de Orçamentos, instalação, documentos, Dashboard e Dados do Negócio. O frontend segue os contratos existentes; o backend permanece fonte de verdade para cálculos e estados derivados.

**Decisões e direção:** decisões da Fase 11 registradas em `docs/development/11-frontend.md`; direção UI-01–UI-04 em `docs/development/11-frontend-visual.md`. Sem alteração de backend, schema, migration, seed ou endpoint.

**Gates de fechamento:** `pnpm typecheck`, `pnpm lint`, `pnpm test --maxWorkers=2` (52 arquivos/702 testes), `pnpm build` e `git diff --check` aprovados em 2026-10-21. Build conserva aviso não bloqueante de chunk acima de 500 kB. No início da auditoria havia alterações de implementação anteriores de FRONTEND-30/31 na árvore de trabalho; foram preservadas, e esta rodada só atualizou a documentação de fechamento.

**Spec:** `docs/development/11-frontend.md`, FRONTEND-03 a FRONTEND-32 concluídas.

---

### Fase 12 — Hardening e entrega

**Estado:** PENDENTE — hardening e entrega permanecem separados das fases funcionais.

**Objetivo:** revisar segurança, observabilidade, configuração de produção, deploy, backup e operação após o escopo funcional estar completo.

- [ ] E2E dos fluxos críticos.
- [ ] Revisão de autorização/autenticação.
- [ ] Revisão CSRF/XSS/logging.
- [ ] Validar ausência de dados sensíveis na ordem de produção.
- [ ] Revisar índices e queries relevantes.
- [ ] Estratégia de backup.
- [ ] Configuração de produção.
- [ ] DEPLOY-SEC-01 — Configurar `trust proxy` com o número exato de hops confiáveis quando a topologia de produção for definida; nunca `trust proxy: true` indiscriminadamente; validar que rate limiting e logs recebem o IP real do cliente.
- [ ] HTTPS.
- [ ] Deploy.
- [ ] Smoke tests pós-deploy.

**Evidência do estado atual:** a Fase 2 já entrega baseline de autenticação, CSRF por `Origin`/`Referer`, rate limiting e cookie; existem 6 arquivos E2E cobrindo Auth, Clientes, Orçamentos e Dados do Negócio. A revisão final, a configuração de produção, `trust proxy`, HTTPS, deploy, backup e smoke tests continuam pendentes.

**Spec:** `docs/development/12-hardening-deploy.md` (a criar na abertura da fase).

---

### Iniciativa complementar — Unificação da composição financeira

**Estado:** CONCLUÍDA — alinhamento arquitetural, modelo de domínio, schema/migração, integração da aplicação, contrato HTTP, frontend e regressão integrada concluídos (UFIN-01 a UFIN-07). Esta iniciativa não reabre nem reclassifica as Fases 4–7 ou 11, que permanecem concluídas conforme seu escopo original.

**Objetivo:** alinhar domínio, persistência, aplicação, API e frontend à composição financeira única definida em `PROJECT_SPEC.md`, preservando as regras financeiras existentes e os dados persistidos.

| Task | Objetivo e dependências | Critério de conclusão |
|---|---|---|
| UFIN-01 — Alinhamento arquitetural e do plano **[x]** | Registrar a estrutura unificada e decompor o trabalho neste plano. | `ARCHITECTURE.md` e este plano descrevem uma coleção única, associação obrigatória ao orçamento, associação opcional à cortina e integridade entre as relações. Nenhuma regra financeira foi alterada. |
| UFIN-02 — Modelo de domínio **[x]** | Consolidar a coleção financeira no aggregate e associar cada lançamento ao orçamento e, opcionalmente, à cortina. | Concluída: testes unitários do domínio comprovam as regras de identidade, associação, transfers e PATCH da seção 3.4 de `ARCHITECTURE.md`, validação antes da mutação e preservação das regras financeiras, do gate de envio e do diff de histórico. Não depende de schema, migração ou persistência. O build do backend permanece temporariamente vermelho nas camadas de aplicação, infraestrutura e presentation até UFIN-04/UFIN-05, por decisão de escopo; testes de domínio e lint passam. |
| UFIN-03 — Schema e migração de dados **[x]** | Modelar a entidade financeira única no Prisma e preparar a migração das duas tabelas existentes, com integridade referencial entre orçamento e cortina. | Concluída: model `FinancialItem` em `backend/prisma/schema.prisma` mapeado para `financial_items`, com `quoteId` obrigatório e `curtainId` opcional; a FK composta `(curtain_id, quote_id)` → `curtains(id, quote_id)` garante que a cortina pertence ao mesmo orçamento, e ambas as FKs usam `ON DELETE CASCADE`. Migração `20261118215647_unify_financial_items` remove `financial_components` e `general_add_ons` sem remapeamento, conforme autorizado, e foi aplicada no banco de desenvolvimento; `prisma validate`, `prisma migrate status` e o diff schema × banco (sem drift) foram aprovados. Comportamento verificado no PostgreSQL: associação entre orçamentos distintos é rejeitada, excluir cortina remove seus lançamentos e mantém os gerais, excluir orçamento remove os demais lançamentos. Nenhuma ordenação de lançamentos foi introduzida. |
| UFIN-04 — Integração da aplicação e persistência **[x]** | Integrar o modelo de domínio unificado aos use cases, mappers de aplicação e repositório; implementar a reconciliação transacional da coleção persistida, incluindo transfers entre associação de cortina e composição geral, junto à atualização do orçamento e ao histórico. | Concluída: o repositório Prisma carrega e grava a coleção única de `financial_items` com `quoteId`/`curtainId`, reconcilia por id na mesma transação do orçamento e do histórico e permite transferir lançamentos entre cortinas e a composição geral preservando o id. `QuoteMapper`, os casos de uso de criação/edição, as projeções de leitura e a consulta SQL de totais passaram a derivar do modelo unificado; na criação, os componentes permanecem aninhados sob a cortina porque uma cortina nova ainda não tem id, e o caso de uso os achata na coleção. O carregamento transacional bloqueia a linha do orçamento (`FOR UPDATE`) para que uma exclusão física concorrente não produza aggregate parcial. Testes de aplicação e de integração com PostgreSQL comprovam preservação de ids e associações, transfers entre cortinas e itens gerais, atomicidade, totais após salvar e recarregar e rejeição com rollback de associações inválidas. `pnpm test` (96 arquivos, 1083 testes), lint e `prisma validate` aprovados. Nessa rodada, o `pnpm build` e os testes E2E permaneceram vermelhos apenas em `presentation/`, que ainda expunha o contrato HTTP anterior; a correção foi feita em UFIN-05. |
| UFIN-05 — Contrato HTTP **[x]** | Representar a composição por uma única propriedade nos contratos de criação, atualização e leitura, mantendo a semântica parcial do PATCH. | Concluída: criação e atualização recebem `financialItems` como coleção única; cortinas novas usam `clientRef` e seus itens usam `curtainRef`, enquanto cortinas existentes e itens existentes usam `curtainId`/`id` definitivos e `curtainId: null` representa a composição geral. A leitura expõe `financialItems[].curtainId` e remove `curtains[].components`/`generalAddOns`. O aggregate resolve as referências uma única vez, valida o estado final em cópia e aplica o PATCH atomicamente; referências desconhecidas, repetidas ou de outro orçamento são rejeitadas antes de qualquer mutação. Edição em `ENVIADO` permanece permitida desde que o estado final preserve a completude, e a confirmação revalida a composição comercial. `pnpm build`, `pnpm lint`, `pnpm test` (96 arquivos, 1089 testes), `pnpm test:e2e` (9 arquivos, 83 testes) e `prisma validate` aprovados em base limpa. |
| UFIN-06 — Frontend **[x]** | Adaptar tipos, schemas, estado, editores e integração para a coleção unificada, mantendo o contexto visual de cada associação e sem calcular totais no cliente. | Concluída: o estado do formulário passou a ser uma única coleção `financialItems`; cada lançamento guarda `curtainKey` com o `serverId` da cortina persistida, o `clientRef` da cortina criada no rascunho ou `null` para a composição geral. Tipos, schemas de leitura e escrita, defaults e serialização seguem o contrato de UFIN-05 (`financialItems`, `curtainRef`/`curtainId`, `curtains[].clientRef`). As telas preservam o contexto visual: componentes continuam sob sua cortina e adicionais gerais na seção própria, ambos filtrados da coleção única. Edições parciais enviam a coleção completa quando ela muda, preservam ids e associações não editadas, removem junto com a cortina os lançamentos associados e continuam exibindo apenas os totais confirmados pelo backend, sem cálculo local. `pnpm typecheck`, `pnpm lint`, `pnpm test` (52 arquivos, 704 testes) e `pnpm build` aprovados. |
| UFIN-07 — Regressão integrada **[x]** | Validar os fluxos completos do orçamento após a mudança de estrutura. | Concluída: `backend/test/financial-composition-regression.e2e-spec.ts` percorre criação com `clientRef`/`curtainRef`, leitura, transferências de lançamentos entre cortinas e composição geral preservando ids, remoção de cortina com itens vinculados, envio, PDF comercial e ordem de produção, verificando no PostgreSQL a ausência de lançamentos órfãos e de associações a cortina de outro orçamento. O arquivo também cobre rejeição atômica de associação estrangeira e exclusão física de rascunho sem resíduos. Gates da rodada: `pnpm build`, `pnpm lint`, `pnpm test` (96 arquivos, 1089 testes), `pnpm test:e2e` (10 arquivos, 86 testes), `prisma validate` e `prisma migrate status`, além de `typecheck`, `lint`, `test` (52 arquivos, 704 testes) e `build` no frontend. A regressão rodou em banco PostgreSQL limpo, sem preservar dados descartáveis do banco de desenvolvimento. |

**Dependências:** UFIN-02 trata somente domínio, regras de negócio, histórico e testes unitários; não depende de persistência. UFIN-03 define a estrutura e migração antes de UFIN-04 integrar use cases, mappers e repositório. UFIN-04 precede a integração do contrato HTTP em UFIN-05; UFIN-05 precede a adaptação do frontend; UFIN-07 depende de todas as tarefas anteriores. Cada tarefa executa suas próprias verificações, além da regressão integrada final.

**Limites de UFIN-02:** não alterar schema Prisma, tabelas ou migrations; não executar operações no banco; não modificar casos de uso, mappers de aplicação, contratos HTTP ou persistência para acomodar o novo modelo. A conclusão de UFIN-02 exige validar integralmente o comportamento do domínio por testes unitários, mas não exige validar carregamento, gravação, reconciliação transacional ou integração com o banco. Essas responsabilidades pertencem a UFIN-03 e UFIN-04.

**Build após UFIN-02 e UFIN-03:** como esses limites proíbem adaptar as camadas consumidoras, ao final da UFIN-02 o `pnpm build` do backend permanece vermelho em `infrastructure/persistence`, `infrastructure/documents`, `application/documents`, `application/use-cases`, `application/queries` e `presentation`, por referências ao modelo anterior (`generalAddOns`, `components`, `quoteId`/`curtainId` ausentes). A UFIN-03 removeu esses models do schema e do client gerado, mas manteve a mesma quebra esperada nas camadas que ainda não foram adaptadas. Essa quebra é temporária e deve ser eliminada em UFIN-04 (persistência e aplicação) e UFIN-05 (contrato HTTP). Até lá, o backend não deve ser publicado e a branch não deve ser mesclada na `main`.

**Build após UFIN-04:** persistência, documentos, casos de uso e consultas voltaram a compilar e todos os testes unitários e de integração passam. A quebra remanescente ficou restrita a `presentation/` (`quote-request.mapper.ts` e `quote-response.mapper.ts`), porque os DTOs HTTP ainda expunham `curtains[].components` e `generalAddOns`; a suíte E2E também permaneceu vermelha por depender desses contratos e das fixtures antigas.

**Build após UFIN-05:** o contrato HTTP passou a expor a coleção única com `clientRef`/`curtainRef` na criação e `curtainId` na edição. `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e` e `prisma validate` passaram em base limpa. O frontend passou a consumir esse contrato em UFIN-06; a branch permaneceu sem condições de publicação ou merge na `main` até a conclusão da regressão integrada em UFIN-07.

**Frontend após UFIN-06:** tipos, schemas, defaults, estado do formulário e serialização passaram a usar a coleção única. O formulário mantém a coleção plana internamente e agrupa os lançamentos por associação na interface; a serialização resolve `serverId`/`clientRef` para `curtainId`/`curtainRef`. `pnpm typecheck`, `pnpm lint`, `pnpm test` (52 arquivos, 704 testes) e `pnpm build` aprovados; permanece apenas o aviso não bloqueante de chunk acima de 500 kB.

**Regressão após UFIN-07:** o fluxo integrado de criação, leitura, edição com transferências, remoção de cortina, envio, confirmação, produção, PDF comercial e ordem de produção passa sobre a coleção unificada, sem lançamentos órfãos nem associações inconsistentes; a exclusão física de rascunho não deixa resíduos. A regressão foi executada em banco PostgreSQL limpo, sem exigir a preservação dos dados descartáveis do banco de desenvolvimento. A restrição de publicação e merge na `main` está levantada.

**Regras preservadas:** as regras de quantidade, preço unitário, total, desconto, ajuste, cálculo dos subtotais e envio permanecem as definidas em `PROJECT_SPEC.md`; esta iniciativa altera a estrutura e os contratos para representá-las de forma unificada.

**Escopo da migração de desenvolvimento:** conforme o estado atual informado, o banco de desenvolvimento contém um cliente e um orçamento em rascunho sem dados históricos relevantes; esse orçamento pode ser descartado ou recriado. UFIN-03 pode descartar os dados das tabelas financeiras antigas e removê-las, sem mecanismo de remapeamento de UUIDs ou preservação dos registros atuais. Essa simplificação vale somente para essa migração no ambiente de desenvolvimento e não define política para futuras migrações com dados relevantes.

---

### Iniciativa complementar — Valor do tecido no bloco da cortina

**Estado:** CONCLUÍDA em 2026-11-26. Spec: `docs/development/13-cortina-valor-tecido.md` (D346–D347).

**Objetivo:** completar o `PROJECT_SPEC.md` §2.3/§2.4/§7.3 permitindo que o preenchimento da cortina inclua material e preço do tecido e que o primeiro salvamento já devolva o valor base da cortina, sem cálculo local e sem duplicar estado financeiro.

| Task | Objetivo e dependências | Critério de conclusão |
|---|---|---|
| TECIDO-01 — Contrato e aplicação **[x]** | Aceitar `fabricUnitPriceCents` em cortina nova e materializar o lançamento `Tecido` com quantidade derivada pelo domínio. | Contrato, mapper, caso de uso de criação e de edição implementados; item criado na mesma transação; validações de medidas, cortina existente e coleção completa cobertas por testes. |
| TECIDO-02 — Frontend **[x]** | Exibir o campo de preço no bloco da cortina nova e enviar o valor no mesmo salvamento. | Campo monetário, validação de medidas, envio de `fabricUnitPriceCents` e força da coleção financeira cobertos por testes; nenhum cálculo local de valores derivados. |
| TECIDO-03 — Regressão e documentação **[x]** | Validar o fluxo completo e atualizar as fontes. | Build, lint, 1095 testes unitários/integração, 86 E2E em PostgreSQL limpo, `prisma validate`/`migrate status`; frontend com typecheck, lint, 713 testes e build; `ARCHITECTURE.md`, `04-orcamentos.md`, `11-frontend.md` e este plano atualizados. |

**Limites:** não há catálogo de material, preço automático por material, campo persistido na cortina, cálculo local nem alteração das regras de desconto, ajuste ou gate de envio.

---

### Iniciativa complementar — Identidade dos documentos e número comercial

**Estado:** EM ANDAMENTO — decisões aprovadas em 2026-11-26/2026-11-28; NUMERO-01 e NUMERO-02 concluídas em 2026-11-28; NUMERO-03 pendente de recriação da homologação.

**Objetivo:** completar dois requisitos de apresentação já presentes nas fontes: a identidade visual dos documentos gerados sob demanda (`PROJECT_SPEC.md` §2.7 e §10.2) e a mudança do prefixo do número comercial (`PROJECT_SPEC.md` §4.3), substituindo `ORÇ-` por um prefixo sem cedilha escolhido pelo produto.

**Contexto:** a UFIN não incluiu a reformulação visual do PDF; ela aparece na UFIN apenas como regressão (UFIN-07). A Fase 8 fechou com aceitação funcional e deixou a finalização visual pendente do PNG da logo (D150). O prefixo `ORÇ-` foi aprovado por D81 em 2026-10-19, que rejeitou `ORC` por contrariar o formato então explícito em `PROJECT_SPEC.md` §4.3; a mudança atual inverte essa decisão e exige atualizar as fontes antes do código.

**Spec:** `docs/development/14-documentos-e-numeracao.md` (D348–D358; todas as decisões aprovadas em 2026-11-26/2026-11-28; implementação pendente).

| Task | Objetivo e dependências | Critério de conclusão |
|---|---|---|
| NUMERO-01 — Decisão e atualização das fontes **[x]** | Registrar D356 (`ORC`) e D357 (recriar dados de teste) e atualizar `PROJECT_SPEC.md` §4.3/§10.2, `ARCHITECTURE.md` e D81/D82 em `04-orcamentos.md`, com nota de substituição. Sem código. Concluída em 2026-11-28. | Fontes normativas atualizadas; prefixo `ORC` registrado; nenhuma decisão aberta no grupo. |
| NUMERO-02 — Domínio e testes **[x]** | Atualizar `quote-number.ts` (regex e formatação) e os testes sensíveis ao formato (`quote-number.spec.ts`, `quote-domain-regression.spec.ts`, regex E2E e fixtures). Depende de NUMERO-01. Concluída em 2026-11-28: build, lint, 96 arquivos/1095 testes e 10 arquivos/86 E2E verdes em PostgreSQL local. | Build, lint e testes unitários verdes; regras de numeração inalteradas; busca e frontend inalterados. |
| NUMERO-03 — Dados de teste e regressão **[ ]** | Aplicar D357: recriar os bancos de desenvolvimento e homologação, rodar E2E e atualizar o fechamento. Depende de NUMERO-02. O banco local de desenvolvimento já foi limpo e os E2E passaram em 2026-11-28; falta a recriação da homologação. | Bancos recriados; nenhuma linha com prefixo antigo; todas as linhas carregam pelo mapper; `pnpm test:e2e` verde; `prisma migrate status` limpo. |
| DOCVIS-01 — Validação e fechamento das decisões visuais **[x]** | Validar D348–D355, incluindo composição visual (D352/D353) e disponibilidade do PNG da logo (D351); D350 já está aprovada. Sem código. Concluída em 2026-11-28; logo incorporada em `backend/src/modules/orcamentos/infrastructure/documents/assets/logo.png`. | Decisões visuais aprovadas e promovidas a `[A]`; asset incorporado ao repositório. |
| DOCVIS-02 — Tema e primitivas de layout **[ ]** | Criar `document-theme.ts` e helpers de layout no renderer, preservando `DocumentWriter`, `wrapText` e paginação. Depende de DOCVIS-01. | Build e lint verdes; testes de quebra e paginação inalterados; helpers cobertos por teste. |
| DOCVIS-03 — PDF comercial **[ ]** | Aplicar a nova composição mantendo D159/D160–D168. Depende de DOCVIS-02 e do asset da logo para o cabeçalho. | Testes de conteúdo e sentinelas verdes; ordem dos blocos preservada; acentos e caracteres pt-BR verificados. |
| DOCVIS-04 — Ordem de produção **[ ]** | Aplicar a nova tabela mantendo D169/D171. Depende de DOCVIS-02. | Testes de conteúdo verdes; nenhum dado proibido; cabeçalho repetido na quebra de página; legibilidade P&B. |
| DOCVIS-05 — Regressão e aceitação visual **[ ]** | Gates completos, PDFs de amostra para revisão humana e atualização de `08-documentos.md` e da spec 14. Depende de DOCVIS-03 e DOCVIS-04. | `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e` verdes; aceitação visual registrada com o PNG real; docs atualizados. |

**Dependências:** NUMERO-01 → NUMERO-02 → NUMERO-03; DOCVIS-01 → DOCVIS-02 → DOCVIS-03/DOCVIS-04 → DOCVIS-05. Recomenda-se executar NUMERO primeiro por ser a mudança menor e mecânica, evitando reescrever exemplos de número duas vezes. A iniciativa inteira precede a Fase 12.

**Limites:** não adicionar campos às projeções fechadas; não alterar contratos HTTP, frontend, schema Prisma (o backfill é migração somente de dados) nem as regras de numeração; não reescrever documentos de auditoria históricos.

---

## 4. Definition of Done por task

Uma task só deve ser marcada como concluída quando, quando aplicável:

- implementação respeita `PROJECT_SPEC.md` e `ARCHITECTURE.md`;
- testes relevantes passam;
- lint/typecheck passam;
- migration é reproduzível quando houver alteração de banco;
- erros esperados possuem tratamento explícito;
- nenhum dado sensível é logado;
- documentação é atualizada quando a decisão implementada muda contrato, schema ou comportamento;
- não existem TODOs críticos escondendo regra incompleta.

---

## 5. Uso recomendado com Codex

Para cada rodada de implementação, fornecer ao agente:

1. a task atual deste plano;
2. a development spec correspondente;
3. trechos relevantes do `PROJECT_SPEC.md`;
4. trechos relevantes do `ARCHITECTURE.md`;
5. estado atual do código/testes.

Evitar solicitar várias fases em um único prompt. O agente deve implementar uma unidade pequena, executar os testes e apresentar o diff/resultado antes da próxima task.
