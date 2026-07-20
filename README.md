# Teste Localiza — Remote (Microfrontend de CEP)

Microfrontend **Remote** do teste técnico. Expõe, via **Module Federation**, o
componente `AddressForm` — bloco de endereço controlado com busca de CEP
(ViaCEP). Consumido em runtime pela aplicação **Host**
([teste-tecnico-localiza-host](https://github.com/EduardoABrito/teste-tecnico-localiza-host)).

## Stack

- **Next.js 15** (Pages Router) · **React 19** · **TypeScript**
- **HeroUI 3** + **Tailwind 4** — UI, provider-less
- **@module-federation/nextjs-mf** (producer) — gera o `remoteEntry`
- **ViaCEP** — autopreenchimento de endereço por CEP

## Como rodar

```bash
pnpm install
pnpm dev            # http://localhost:3001
```

- Demo standalone do componente: <http://localhost:3001>
- `remoteEntry` (consumido pelo Host):
  <http://localhost:3001/_next/static/chunks/remoteEntry.js>

```bash
pnpm build          # gera o remoteEntry + build de produção
pnpm start          # serve produção em :3001
pnpm lint
pnpm typecheck
```

> Os scripts `dev`/`build` já injetam `NEXT_PRIVATE_LOCAL_WEBPACK=true`, exigido
> pelo `@module-federation/nextjs-mf` (usa webpack, **não** Turbopack).

## Como o projeto foi criado

Base `create-next-app` (Next 15, **Pages Router**), desenvolvido spec-driven —
PRD → plano → tarefas em [`.specs/`](./.specs). O componente foi desenhado como
**leaf controlado**: só recebe `value` e emite `onChange`, sem guardar estado de
negócio nem cruzar React Context pela fronteira do microfrontend.

## Arquitetura (visão geral)

O Remote é um **producer** de Module Federation: publica um `remoteEntry.js` que
o Host baixa em runtime. Não tem estado de negócio — só expõe um componente
controlado que fala com a ViaCEP.

```mermaid
flowchart LR
  subgraph Remote["REMOTE :3001 — Next 15 / Pages Router"]
    RE["remoteEntry.js<br/>(NextFederationPlugin)"]
    AF["AddressForm<br/>(controlado, HeroUI)"]
    HOOK["use-viacep"]
    SVC["viacep.service"]
    RE --> AF --> HOOK --> SVC
  end
  Host["HOST :3000"] -. "loadRemote<br/>(runtime, ssr:false)" .-> RE
  AF -. "value / onChange" .-> Host
  SVC --> VIACEP["ViaCEP API"]
```

## O que tem no projeto

### O componente exposto (`remote/AddressForm`)

Fonte da verdade: `src/components/AddressForm/address.types.ts` (chaves em
inglês). O Host espelha estes tipos no próprio repo.

```ts
export type Address = {
  zipCode: string        // CEP mascarado "12345-678"
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string           // ViaCEP: localidade
  state: string          // ViaCEP: uf (2 letras)
}

export type AddressFormLocale = 'pt-BR' | 'en-US'
export type AddressFormErrors = Partial<Record<keyof Address, string>>

export type AddressFormProps = {
  value: Address
  onChange: (address: Address) => void
  disabled?: boolean
  errors?: AddressFormErrors   // mensagens de erro por campo (validação do Host)
  locale?: AddressFormLocale   // idioma dos labels; default 'pt-BR'
}
```

- **Controlado**: todo estado sobe via `onChange`. O Remote só guarda o
  transitório da busca (loading/erro).
- Ao completar o CEP (8 dígitos) ou no blur, consulta a ViaCEP e autopreenche
  street/neighborhood/city/state (ficam read-only); `number`/`complement`
  seguem editáveis.
- Máscara de CEP `#####-###` (`format-cep`).
- **Erros tipados** (`viacep.service`): `ViaCepError` com razão
  (`invalid_cep`/`not_found`/`timeout`/`network`), timeout de 8s
  (`AbortController`); trata o `200 { erro: true }` da ViaCEP como não-encontrado.
- **Guarda de corrida** (`use-viacep`): `requestIdRef` garante que só a última
  busca aplica resultado.
- **Validação e i18n moram no Host, não cruzam a fronteira via Context**: o Host
  injeta `errors` e escolhe `locale` por prop. O dicionário de traduções
  (`locales.ts`, pt-BR/en-US) fica no Remote.

### Como o Host consome

O Host usa `@module-federation/enhanced/runtime` (runtime, sem plugin webpack):

```ts
import { createInstance, loadRemote } from '@module-federation/enhanced/runtime'

createInstance({
  name: 'host',
  remotes: [{ name: 'remote', entry: 'http://localhost:3001/_next/static/chunks/remoteEntry.js' }],
})
const AddressForm = dynamic(() => loadRemote('remote/AddressForm'), { ssr: false })
```

## Estrutura

```
src/components/AddressForm/
  AddressForm.tsx      componente exposto (controlado, HeroUI)
  address.types.ts     contrato Address + Props (fonte da verdade)
  viacep.service.ts    chamada ViaCEP + ViaCepError tipado (timeout 8s)
  use-viacep.ts        hook (loading/erro/data + guarda de corrida)
  format-cep.ts        máscara #####-###
  locales.ts           dicionário i18n interno (pt-BR / en-US)
src/components/DemoContent.tsx   conteúdo client-only da demo
pages/{_app,index}.tsx
next.config.js         NextFederationPlugin (exposes ./AddressForm)
.specs/                PRD / plano / tarefas (spec-driven)
```

## Decisões arquiteturais

### Next 15 Pages Router (não 16 App Router)
O `@module-federation/nextjs-mf` — quem gera o `remoteEntry` — suporta apenas
`next 12–15` + Pages Router.
**Por quê:** não há suporte a App Router nem Next 16 no producer. Fixar o Remote
em 15 é o caminho que funciona; o Host segue em Next 16 e consome via
`enhanced/runtime`. Repos independentes com versões diferentes é legítimo em
microfrontend — o contrato entre eles é o componente, não a versão do framework.

### `react`/`react-dom` NÃO compartilhados (`shared: {}`)
O `nextjs-mf` zera o `react` no server (SSR), quebrando build e página demo
quando marcados como singleton.
**Por quê:** como o Host consome `AddressForm` como **leaf controlado** (só
`value`/`onChange`, sem React Context cruzando a fronteira), o Remote pode
empacotar o próprio react com segurança — o dual-react fica isolado no
componente e não vaza. Trade-off consciente: bundle um pouco maior em troca de
build estável. (Context cruzando a fronteira exigiria o singleton — não é o caso.)

### Componente controlado (leaf), sem estado de negócio
`AddressForm` só recebe `value` e emite `onChange`; guarda apenas o transitório
da busca (loading/erro).
**Por quê:** o dono do dado é o Host (o formulário de cliente). Manter o Remote
stateless torna a fronteira previsível, testável e reutilizável, e é o que
permite não compartilhar react (acima).

### Demo `/` client-only
O conteúdo que importa HeroUI é carregado com `dynamic(..., { ssr:false })`.
**Por quê:** evita SSR de componentes federados (mesma razão do `shared: {}`) e
dá uma página de teste isolada do componente sem subir o Host.

### HeroUI 3 provider-less
Sem `HeroUIProvider` global — mesma convenção do Host.
**Por quê:** os componentes usados não exigem provider; menos setup cruzando a
fronteira do microfrontend.

## Contrato com o Host

O tipo `Address` aqui é a **fonte da verdade**. O Host valida a resposta na
borda com Zod espelhando este contrato; divergência é um risco documentado
(repos independentes, sem pacote `shared`).
