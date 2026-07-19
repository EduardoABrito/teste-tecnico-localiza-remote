# TASKS — Microfrontend de Endereço/CEP (Remote)

> Fase spec-driven: **TASKS**. Base: `plan-microfrontend-cep.md`.
> Ordenadas por dependência. Cada task ≤5 arquivos. Não implementar até liberar.
> Marcar `[x]` ao concluir + rodar o Verify.

---

### Decisão travada nesta fase
**Next 15 (Pages Router) no Remote** + `@module-federation/nextjs-mf` latest.
Next 16 não casa com nextjs-mf. React/react-dom **19** (match Host).
Se nextjs-mf não suportar 15 no setup, cair p/ Next 14 (validar em T-R1).

---

## Marco C1 — Scaffold

- [ ] **T-R1: Bootstrap Next Pages Router**
  - Acceptance: projeto Next 15 Pages Router, TS estrito, roda em :3001; sem App Router.
  - Verify: `pnpm dev` → `http://localhost:3001` responde 200 (placeholder).
  - Files: `package.json`, `tsconfig.json`, `next.config.js`, `.gitignore`, `pages/_app.tsx`

- [ ] **T-R2: Tailwind 4 + HeroUI 3**
  - Acceptance: HeroUIProvider em `_app.tsx`; Tailwind processando; um `<Button>` HeroUI renderiza estilizado.
  - Verify: `pnpm dev` mostra botão HeroUI estilizado numa página teste.
  - Files: `postcss.config.mjs`, `src/styles/globals.css`, `tailwind.config` (se v4 precisar), `pages/_app.tsx` (edit)

- [ ] **T-R3: ESLint + Prettier**
  - Acceptance: lint roda limpo; naming conventions do Host respeitadas.
  - Verify: `pnpm lint` sem erros.
  - Files: `eslint.config.mjs`, `.prettierrc`

---

## Marco C2 — Contrato

- [ ] **T-R4: Tipos Address (fonte da verdade)**
  - Acceptance: `Address` + `AddressFormProps` exportados; documentado que é canônico.
  - Verify: `pnpm tsc --noEmit` ok.
  - Files: `src/components/AddressForm/address.types.ts`, `src/components/AddressForm/index.ts`

---

## Marco C3 — Lógica (paralelo a C2 após C1)

- [ ] **T-R5: Máscara CEP**
  - Acceptance: `formatCep('12345678')==='12345-678'`; `unmaskCep('12345-678')==='12345678'`; entrada parcial não quebra.
  - Verify: teste manual/unit no console; casos borda (vazio, >8 dígitos, letras).
  - Files: `src/components/AddressForm/format-cep.ts`

- [ ] **T-R6: viacep.service**
  - Acceptance: `fetchAddressByCep(cep)` → `Address` parcial (logradouro/bairro/cidade/estado) p/ CEP válido; `{erro:true}` ou HTTP!=200 → lança erro tipado; timeout tratado.
  - Verify: `01001-000` → Praça da Sé / São Paulo / SP; `00000-000` → erro tratado.
  - Files: `src/components/AddressForm/viacep.service.ts`

- [ ] **T-R7: use-viacep hook**
  - Acceptance: expõe `{ search, data, loading, error }`; não busca CEP incompleto (<8 dígitos).
  - Verify: hook num componente teste dispara loading→data; erro seta `error`.
  - Files: `src/components/AddressForm/use-viacep.ts`

---

## Marco C4 — Componente

- [ ] **T-R8: AddressForm (controlado, HeroUI)**
  - Acceptance: inputs CEP(máscara)/logradouro/número/complemento/bairro/cidade/estado; CEP válido faz autofill (logradouro/bairro/cidade/estado), mantém número/complemento; erro mostra msg; `disabled` propaga; todo estado sobe via `onChange(Address)`.
  - Verify: montar em página teste; digitar CEP válido preenche; inválido → msg; editar número emite onChange.
  - Files: `src/components/AddressForm/AddressForm.tsx`, `AddressForm.styles.ts` (se usar), `index.ts` (edit)

---

## Marco C5 — Demo

- [ ] **T-R9: Página demo standalone**
  - Acceptance: `/` renderiza `AddressForm` com estado local + dump JSON do `value` (debug).
  - Verify: `/` funciona sem Host; JSON reflete edições em tempo real.
  - Files: `pages/index.tsx`

---

## Marco C6 — Module Federation producer

- [ ] **T-R10: NextFederationPlugin (exposes + shared)**
  - Acceptance: `webpack` instalado local + env `NEXT_PRIVATE_LOCAL_WEBPACK=true` (requisito nextjs-mf); `next.config.js` com container name `remote`, `exposes { './AddressForm': './src/components/AddressForm' }`, `filename: static/chunks/remoteEntry.js`, `shared` react/react-dom/@heroui/react singleton. **Sem Turbopack** (nextjs-mf exige webpack).
  - Verify: `GET http://localhost:3001/_next/static/chunks/remoteEntry.js` → 200; sem erro no build/dev.
  - Files: `next.config.js` (edit), `package.json` (edit: webpack dep, env no script dev)

- [ ] **T-R11: Validar handshake com consumer enhanced/runtime**
  - Acceptance: remoteEntry (gerado por nextjs-mf) é carregável por `@module-federation/enhanced/runtime` `loadRemote('remote/AddressForm')` do Host; nomes/escopo/shared alinhados (container `remote`, share react/react-dom singleton compatível).
  - Verify: DevTools confirma `remote` + `./AddressForm`; teste rápido de `loadRemote` num consumer enhanced resolve o módulo sem erro de React duplicado. Anotar URL exata p/ o Host.
  - Files: — (verificação cross-repo)

---

## Marco final — Docs

- [ ] **T-R12: README Remote**
  - Acceptance: como rodar isolado (:3001), como o Host consome, contrato `Address`, decisão Next 15/Pages/nextjs-mf.
  - Verify: seguir o README do zero sobe o Remote.
  - Files: `README.md`

---

## Resumo dependências
```
T-R1 → T-R2 → T-R3
T-R1 → T-R4 (contrato)
T-R1 → T-R5, T-R6 → T-R7
T-R4+T-R7 → T-R8 → T-R9
T-R8 → T-R10 → T-R11
tudo → T-R12
```
Paralelizável após T-R1: {T-R4} e {T-R5→T-R6→T-R7}.
