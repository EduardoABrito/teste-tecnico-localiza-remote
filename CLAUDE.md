# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The **Remote** microfrontend of a technical test. It exposes a single component — `AddressForm` — over **Module Federation**, consumed at runtime by a separate **Host** repo (`teste-tecnico-localiza-host`, in the sibling directory). This repo is the *producer*: it generates the `remoteEntry.js` the Host loads.

## Commands

```bash
pnpm install
pnpm dev          # http://localhost:3001 (standalone demo of AddressForm)
pnpm build        # produces remoteEntry + production build
pnpm start        # serves production on :3001
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
```

- `remoteEntry` (what the Host consumes): `http://localhost:3001/_next/static/chunks/remoteEntry.js`
- `dev`/`build` inject `NEXT_PRIVATE_LOCAL_WEBPACK=true` — required by `@module-federation/nextjs-mf`, which uses **webpack, not Turbopack**. Do not switch these scripts to Turbopack.
- No test runner is configured; there are no unit tests.

## Stack

Next.js 15 (**Pages Router**) · React 19 · TypeScript · HeroUI 3 + Tailwind 4 (provider-less, no `HeroUIProvider`) · ViaCEP for CEP autofill.

## Architecture

### The exposed component (`src/components/AddressForm/`)

`AddressForm` is a **fully controlled leaf**: it takes `value: Address` + `onChange`, and holds no business state — only transient search state (loading/error). This design is deliberate and load-bearing for Module Federation (see constraints below). Files:

- `address.types.ts` — **source of truth** for the `Address` contract and props. The Host mirrors these types in its own repo; the repos are independent and integrate only at runtime, so any change here must be manually reflected in the Host.
- `viacep.service.ts` — ViaCEP fetch + mapping to `ViaCepAddress`; throws typed `ViaCepError` (reasons: `invalid_cep`/`not_found`/`timeout`/`network`) with pt-BR messages. Has an 8s `AbortController` timeout; treats ViaCEP's `200 { erro: true }` as not-found.
- `use-viacep.ts` — hook wrapping the service with loading/error/data; uses a `requestIdRef` to guard against race conditions (only the latest search applies).
- `format-cep.ts` — CEP mask `#####-###` (`formatCep`/`unmaskCep`/`isCepComplete`), string-only, no deps.
- `locales.ts` — internal i18n dictionary (`pt-BR` default, `en-US`). i18n does **not** cross the MF boundary via Context; the Host passes only a `locale` prop.

The CEP search fires when the field reaches 8 digits or on blur; it autofills street/neighborhood/city/state (which stay read-only), while number/complement remain user-editable.

### Contract note (README is partially stale)

`Address` uses **English keys**: `zipCode`, `street`, `number`, `complement?`, `neighborhood`, `city`, `state`. The README's `Address` snippet still shows Portuguese keys (`cep`, `logradouro`, …) — trust `address.types.ts`, not the README.

### Demo page

`pages/index.tsx` is a thin SSR-safe shell; the HeroUI content lives in `src/components/DemoContent.tsx` and is loaded via `dynamic(..., { ssr: false })`.

## Module Federation constraints (do not break these)

- **Container name is `remote`**; the Host references `remote/AddressForm`. Configured in `next.config.js` via `NextFederationPlugin` (`exposes: { './AddressForm': './src/components/AddressForm' }`).
- **`react`/`react-dom` are NOT shared** (`shared: {}`). `nextjs-mf` nulls out `react` on the server during SSR, which breaks the build and the demo page. Because the Host consumes `AddressForm` as a controlled leaf (props only, no React Context across the boundary), the Remote safely bundles its own React — the dual-React is isolated to the component. Do not add React to `shared`.
- **Anything importing HeroUI/federated code must be client-only** (`ssr: false`), because federated modules resolve to `null` under `nextjs-mf` SSR.
- **Pages Router + Next 15 is required**: `nextjs-mf` supports only Next 12–15 with Pages Router — not App Router, not Next 16. (The Host runs Next 16 and consumes via `@module-federation/enhanced/runtime`; independent repos on different versions is intentional.)

## Spec-driven

The feature was built spec-first; PRD / plan / tasks live in `.specs/`.
