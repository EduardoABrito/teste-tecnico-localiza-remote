import dynamic from 'next/dynamic'
import Head from 'next/head'

// Client-only: o conteúdo importa react/@heroui compartilhados via Module
// Federation, que resolvem `null` no SSR do nextjs-mf. Renderiza só no browser.
// O shell abaixo NÃO usa componentes HeroUI (por isso o SSR não quebra).
const DemoContent = dynamic(() => import('@/components/DemoContent'), {
  ssr: false,
  loading: () => <p className="text-sm text-foreground/60">Carregando…</p>,
})

export default function DemoPage() {
  return (
    <>
      <Head>
        <title>Remote · AddressForm (demo)</title>
        <meta name="description" content="Demo standalone do microfrontend de endereço/CEP." />
      </Head>

      <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 p-6">
        <header className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Microfrontend · AddressForm</h1>
          <p className="text-sm text-foreground/60">
            Demo standalone do componente exposto como <code>remote/AddressForm</code> via Module Federation.
          </p>
        </header>

        <DemoContent />
      </main>
    </>
  )
}
