# PRD — Microfrontend de Endereço/CEP (Remote)

> Teste Técnico Localiza — Desenvolvedor Front-end (React + Next.js)
> Repositório **Remote**. Consumido pelo **Host** (`teste-tecnico-localiza-host`).
> Status: `APPROVED` · Fase spec-driven: **SPECIFY concluída** → pronto p/ PLAN

---

## 1. Objetivo

Construir um **Microfrontend (Remote)** em Next.js que expõe, via **Module
Federation**, um componente de **endereço** com busca por **CEP** (ViaCEP). O
Host consome esse componente em runtime e o embute no formulário de cliente.

**Sucesso =** `remoteEntry.js` servido em `http://localhost:3001`; Host carrega
`remote/AddressForm` via runtime; digitar CEP válido preenche
logradouro/bairro/cidade/estado; dados fluem pro Host via `onChange`.

### Por que Remote separado
PDF exige a busca de CEP como microfrontend separado do Host (peso 40% =
"Implementação e consumo do Microfrontend"). Remote é **leve e focado** — NÃO
herda o boilerplate pesado do Host.

---

## 2. Escopo

### Dentro (Remote)
- App Next.js **mínima** (Pages Router) só para **produzir** o remoteEntry.
- `@module-federation/nextjs-mf` como **producer** (`exposes`).
- Componente exposto **`AddressForm`**: bloco de endereço completo, controlado.
- UI com **HeroUI 3 + Tailwind 4** (padroniza visual com o Host).
- Integração **ViaCEP** (`https://viacep.com.br/ws/{cep}/json/`).
- **Máscara de CEP** `#####-###` no input.
- Página demo (`/`) renderizando o `AddressForm` isolado (dev/preview standalone).
- TypeScript, contrato `Address` tipado como fonte da verdade.

> **Nota de padronização**: Remote reusa **convenções** do Host (naming
> `*.component.tsx`/`*.types.ts`/`*.service.ts`, TS estrito, HeroUI + Tailwind),
> mas **não** o boilerplate inteiro — App Router/Turbopack do Host são
> incompatíveis com o producer `nextjs-mf` (exige Pages Router + webpack).

### Fora
Persistência, CRUD, backend, auth, i18n pesado. O Remote **não guarda estado
de negócio** — é controlado (recebe `value`, emite `onChange`).

---

## 3. Decisões de arquitetura MF

| Decisão | Escolha | Motivo |
|---|---|---|
| Papel | **Producer** | nextjs-mf é sólido produzindo remoteEntry; consumir é o frágil |
| Router | **Pages Router** | nextjs-mf battle-tested em Pages; App Router briga com plugin |
| Bundler | webpack (nextjs-mf) | plugin exige webpack; Remote não usa Turbopack |
| Exposição | `exposes: { './AddressForm': './components/AddressForm' }` | leaf component, baixo acoplamento |
| Shared | `react`, `react-dom` singleton | evita dual-React no Host (React 19 match) |
| Porta | **3001** | Host espera remoteEntry em :3001 |

Host consome com `@module-federation/runtime` (`loadRemote`), não com o plugin —
por isso o Remote precisa expor um remoteEntry MF-compatível padrão.

---

## 4. Contrato exposto (fonte da verdade)

```ts
// components/AddressForm/address.types.ts
export type Address = {
  cep: string          // "12345-678"
  logradouro: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string       // localidade (ViaCEP)
  estado: string       // uf (ViaCEP, 2 letras)
}

export type AddressFormProps = {
  value: Address
  onChange: (address: Address) => void
  disabled?: boolean
}
```

Comportamento:
- Input CEP com máscara `#####-###`; ao completar/blur, chama ViaCEP.
- ViaCEP OK → preenche logradouro/bairro/cidade(localidade)/estado(uf),
  mantém `numero`/`complemento` editáveis pelo usuário.
- ViaCEP `{ erro: true }` ou 400 → mensagem "CEP não encontrado", não trava.
- Loading state durante fetch; erro de rede tratado.
- Componente **controlado**: todo estado sobe via `onChange`.

Host **espelha** esse tipo `Address` (repos independentes). Este arquivo é a
referência canônica; divergência é risco documentado nos 2 READMEs.

---

## 5. Estrutura de pastas

```
src/
  components/
    AddressForm/
      AddressForm.tsx         componente exposto (controlado, HeroUI Input)
      address.types.ts        contrato Address + Props (fonte da verdade)
      use-viacep.ts           hook: fetch + parse + estados (loading/erro)
      viacep.service.ts       chamada ViaCEP + mapeamento p/ Address
      format-cep.ts           máscara #####-### (aplica/remove, sem dep)
      index.ts
  pages/
    _app.tsx
    index.tsx                 demo standalone do AddressForm
next.config.js                NextFederationPlugin (exposes, shared, remoteEntry)
```

---

## 6. Comandos

```bash
pnpm install
pnpm dev        # :3001 — serve app + remoteEntry.js
pnpm build
pnpm start      # :3001 produção
pnpm lint
```

`next.config.js` (essência):
```js
const { NextFederationPlugin } = require('@module-federation/nextjs-mf')
// webpack: exposes { './AddressForm': './src/components/AddressForm' }
//          filename: 'static/chunks/remoteEntry.js'
//          shared: { react: { singleton:true }, 'react-dom': { singleton:true } }
```

Deps a adicionar: `@module-federation/nextjs-mf`, `@heroui/react`,
`@heroui/styles`, `tailwindcss`. (HeroUI compartilhado como singleton no `shared`
do MF p/ evitar duplicar estilos/contexto ao ser consumido.)

---

## 7. Code Style

- TypeScript estrito, sem `any`.
- Componente controlado, sem estado de negócio interno (só UI/loading).
- Service ViaCEP isolado do componente (testável).
- Mensagens de erro em pt-BR.
- Sem dependência do Host; Remote roda 100% standalone (`/`).

---

## 8. Boundaries

- **Always**: manter `AddressForm` controlado; expor só o necessário; Remote
  roda isolado; validar/normalizar CEP antes do fetch.
- **Ask first**: mudar contrato `Address`; trocar Pages→App Router; adicionar
  deps além de nextjs-mf; mudar porta 3001.
- **Never**: acoplar ao Host; guardar dado de negócio; commitar segredos.

---

## 9. Critérios de sucesso (testáveis)

1. `pnpm dev` sobe :3001 e serve `remoteEntry.js` (200).
2. `/` renderiza `AddressForm` standalone funcional.
3. CEP válido (ex. `01001-000`) → preenche Praça da Sé / São Paulo / SP.
4. CEP inválido → mensagem de erro, sem crash.
5. `onChange` emite `Address` completo a cada edição.
6. Host consome `remote/AddressForm` via runtime sem erro de React duplicado.
7. README: como rodar isolado e como o Host consome.

---

## 10. Riscos

| Risco | Mitigação |
|---|---|
| Dual-React ao ser consumido | `shared` singleton react/react-dom; React 19 = versão do Host |
| Consumer runtime não casa com producer nextjs-mf | Padronizar nome `remote`, escopo e path do remoteEntry; validar handshake cedo |
| ViaCEP fora do ar / rate limit | Tratar erro/timeout; mensagem clara; não travar Host |
| CORS ViaCEP | ViaCEP permite GET cross-origin público; sem proxy |

---

## 11. Open Questions

- [x] Máscara de CEP → **`format-cep.ts` manual** (`#####-###`, sem dep).
- [x] Estilo do Remote → **HeroUI 3 + Tailwind 4** (padroniza com Host, estilos
      autocontidos, HeroUI singleton no MF shared).
- [ ] Demo `/` deve mostrar o JSON do `Address`? → default: **sim**, ajuda debug.

---

## 12. Próxima fase
Após aprovação humana → **PLAN** → **TASKS** → **IMPLEMENT**. O Remote deve
estar rodando (:3001) antes de integrar/validar o consumo no Host.
