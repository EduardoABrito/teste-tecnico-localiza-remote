import { useState } from 'react'

import { Card, CardContent, CardHeader, CardTitle, Code } from '@heroui/react'

import { AddressForm, emptyAddress, type Address } from '@/components/AddressForm'

/**
 * Conteúdo da página demo. Isolado em componente client-only porque importa o
 * `react`/`@heroui/react` compartilhados via Module Federation, que resolvem
 * `null` durante o SSR do nextjs-mf. Carregado com `ssr: false` em `pages/index`.
 */
export default function DemoContent() {
  const [address, setAddress] = useState<Address>(emptyAddress)

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Formulário</CardTitle>
        </CardHeader>
        <CardContent>
          <AddressForm value={address} onChange={setAddress} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>value (debug)</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="overflow-x-auto rounded-md bg-foreground/5 p-4 text-xs leading-relaxed">
            {JSON.stringify(address, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  )
}
