# Teste Localiza — Remote (Microfrontend de CEP)

Microfrontend **Remote** do teste técnico. Expõe, via **Module Federation**, o
componente `AddressForm` — bloco de endereço controlado com busca de CEP
(ViaCEP). Consumido em runtime pela aplicação **Host**
([teste-tecnico-localiza-host](https://github.com/EduardoABrito/teste-tecnico-localiza-host)).

## Stack

- **Next.js 15** (Pages Router) · **React 19** · **TypeScript**
- **HeroUI 3** + **Tailwind 4**
- **@module-federation/nextjs-mf** (producer)

## Rodar local

```bash
pnpm install
pnpm dev        # http://localhost:3001
```

- Demo standalone do componente: <http://localhost:3001>
- remoteEntry (consumido pelo Host): <http://localhost:3001/_next/static/chunks/remoteEntry.js>

```bash
pnpm build      # gera o remoteEntry + build de produção
pnpm start      # serve produção em :3001
pnpm lint
pnpm typecheck
```

> O script `dev`/`build` já injeta `NEXT_PRIVATE_LOCAL_WEBPACK=true`, exigido pelo
> `@module-federation/nextjs-mf` (usa webpack, **não** Turbopack).

## O contrato exposto

```ts
// remote/AddressForm
export type Address = {
  cep: string          // "12345-678"
  logradouro: string
  numero: string
  complemento?: string
  bairro: string
  cidade: string       // ViaCEP: localidade
  estado: string       // ViaCEP: uf (2 letras)
}

export type AddressFormProps = {
  value: Address
  onChange: (address: Address) => void
  disabled?: boolean
}
```

- **Controlado**: todo estado sobe via `onChange`. O Remote não guarda estado de
  negócio — só o transitório da busca (loading/erro).
- Ao completar o CEP (8 dígitos) ou no blur, consulta a ViaCEP e autopreenche
  logradouro/bairro/cidade/estado; `numero`/`complemento` seguem editáveis.
- CEP inválido → mensagem "CEP não encontrado", sem travar.

## Como o Host consome

O Host usa `@module-federation/enhanced/runtime` (runtime, sem plugin webpack):

```ts
import { createInstance, loadRemote } from '@module-federation/enhanced/runtime'
createInstance({
  name: 'host',
  remotes: [{ name: 'remote', entry: 'http://localhost:3001/_next/static/chunks/remoteEntry.js' }],
})
const AddressForm = dynamic(() => loadRemote('remote/AddressForm'), { ssr: false })
```

## Decisões arquiteturais

- **Next 15 Pages Router (não 16 App Router)**: `nextjs-mf` (quem gera o
  `remoteEntry`) suporta apenas `next 12–15` + Pages Router; não suporta App
  Router nem Next 16 (deprecado, EOL fim-2026). O Host segue em Next 16 e
  consome via runtime enhanced — repositórios independentes, versões diferentes
  é legítimo.
- **`react`/`react-dom` NÃO são compartilhados** (`shared: {}`): o `nextjs-mf`
  zera o `react` no server (SSR), quebrando build e página demo. Como o Host
  consome `AddressForm` como **leaf controlado** (props `value`/`onChange`, sem
  React Context cruzando a fronteira), o Remote empacota o próprio react com
  segurança — o dual-react fica isolado no componente e não causa problema.
- **Demo `/` client-only**: o conteúdo que importa HeroUI é carregado com
  `dynamic(..., { ssr:false })`, evitando SSR de componentes federados.
- **HeroUI 3 é provider-less** para os componentes usados (mesma convenção do
  Host) — sem `HeroUIProvider` global.

## Estrutura

```
src/components/AddressForm/
  AddressForm.tsx      componente exposto (controlado, HeroUI)
  address.types.ts     contrato Address + Props (fonte da verdade)
  viacep.service.ts    chamada ViaCEP + mapeamento
  use-viacep.ts        hook (loading/erro/data)
  format-cep.ts        máscara #####-###
src/components/DemoContent.tsx   conteúdo client-only da demo
pages/{_app,index}.tsx
next.config.js         NextFederationPlugin (exposes ./AddressForm)
```

Specs (spec-driven) em [`.specs/`](./.specs).
