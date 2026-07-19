# PLAN — Microfrontend de Endereço/CEP (Remote)

> Fase spec-driven: **PLAN**. Base: `prd-microfrontend-cep.md` (APPROVED).
> Não implementar ainda — este doc é revisável antes de TASKS/IMPLEMENT.

---

## 0. Estratégia

Remote é **pré-requisito** do Host (Host precisa do `remoteEntry.js` :3001 pra
validar MF). Construir Remote **de baixo pra cima**: contrato → service ViaCEP →
máscara → componente → demo standalone → exposição MF. Cada camada verificável
isolada antes de subir.

Ordem por dependência (não por importância):

```
C1 scaffold Next Pages Router + HeroUI + Tailwind
      │
C2 contrato Address + tipos            ← fonte da verdade
      │
C3 viacep.service + format-cep         ← lógica pura, testável sem UI
      │
C4 AddressForm (HeroUI, controlado)    ← usa C2+C3
      │
C5 demo / (standalone)                 ← valida C4 sem Host
      │
C6 nextjs-mf producer + remoteEntry    ← expõe C4 ; valida handshake
```

C2→C3 podem ser paralelos após C1. C4 depende de ambos. C6 por último.

---

## 1. Componentes e dependências

| # | Componente | Depende de | Entrega |
|---|---|---|---|
| C1 | Scaffold: `package.json`, `next.config.js` (sem MF ainda), Tailwind, HeroUI provider em `_app.tsx`, tsconfig, eslint | — | app roda :3001 |
| C2 | `address.types.ts` (`Address`, `AddressFormProps`) | C1 | contrato canônico |
| C3 | `viacep.service.ts` (fetch+map+erro), `use-viacep.ts` (loading/erro/data), `format-cep.ts` (máscara) | C2 | lógica ViaCEP + máscara |
| C4 | `AddressForm.tsx` controlado (HeroUI Input, máscara CEP, autofill, disabled, erro) | C2, C3 | componente exposto |
| C5 | `pages/index.tsx` demo standalone (render AddressForm + dump JSON do value) | C4 | preview isolado |
| C6 | `NextFederationPlugin` no `next.config.js`: `exposes ./AddressForm`, `shared` react/react-dom/heroui singleton, `remoteEntry.js` | C4 | remoteEntry :3001 |

---

## 2. Checkpoints de verificação

| Após | Verificar |
|---|---|
| C1 | `pnpm dev` sobe :3001; página em branco/placeholder renderiza; HeroUI estilizado |
| C3 | `viacep.service` retorna `Address` p/ `01001-000` (Praça da Sé/SP); `{erro:true}` → erro tratado; `format-cep('12345678')==='12345-678'` |
| C4 | demo: digitar CEP válido preenche campos; inválido mostra msg; `numero`/`complemento` editáveis; `onChange` emite Address completo |
| C5 | `/` funciona standalone, dump JSON reflete edições |
| C6 | `GET http://localhost:3001/_next/static/chunks/remoteEntry.js` → 200; container name = `remote`; expõe `./AddressForm` |

Verificação manual (PDF não exige testes). Se sobrar tempo: 1 unit test do
`viacep.service` + `format-cep`.

---

## 3. Riscos no plano e mitigação

| Risco | Quando aparece | Mitigação |
|---|---|---|
| React 19 mismatch producer/consumer | C6 + integração Host | fixar react/react-dom 19 = versão Host; `shared singleton` |
| nextjs-mf x versão do Next | C1/C6 | usar Next compatível com nextjs-mf (provável Next 14/15 Pages, **não** 16); validar cedo em C6 |
| HeroUI 3 requer setup Tailwind específico | C1 | seguir setup HeroUI oficial; validar estilo em C1 |
| ViaCEP timeout/erro | C3 | timeout + try/catch + mensagem; nunca travar |
| remoteEntry path diverge do que Host espera | C6 | fixar `filename: static/chunks/remoteEntry.js` + nome `remote`; alinhar com plan do Host §MF |

> **Decisão pendente que afeta C1**: versão do Next no Remote. nextjs-mf
> historicamente **não** casa com Next 16. Provável fixar **Next 14/15** no
> Remote (Host segue Next 16 — repos independentes, ok). Confirmar em TASKS.

---

## 4. Ordem de execução (sequencial)

1. C1 scaffold → checkpoint
2. C2 + C3 (paralelo) → checkpoint C3
3. C4 → checkpoint
4. C5 demo → checkpoint
5. C6 MF producer → checkpoint (remoteEntry 200)
6. **Handshake cross-repo**: Host carrega `remote/AddressForm` (validado no plan do Host)

---

## 5. Saída desta fase
Aprovado o plano → **TASKS** (quebrar C1–C6 em tarefas ≤5 arquivos, com
acceptance + verify cada). Sem código antes disso.
