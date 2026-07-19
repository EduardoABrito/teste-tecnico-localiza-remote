// @ts-check
const { NextFederationPlugin } = require('@module-federation/nextjs-mf')

/**
 * Configuração do PRODUCER de Module Federation.
 *
 * - Container name: `remote` (o Host referencia `remote/AddressForm`).
 * - remoteEntry servido em `/_next/static/chunks/remoteEntry.js` (porta 3001).
 * - NÃO compartilhamos `react`/`react-dom` como singleton: o nextjs-mf zera o
 *   react no server (SSR), quebrando o build e a página demo. Como o Host
 *   consome `AddressForm` como leaf controlado (props value/onChange, sem
 *   React Context cruzando a fronteira), o remote pode empacotar o próprio
 *   react com segurança (dual-react isolado no componente). Ver README.
 *
 * Requer webpack (NÃO Turbopack). O script `dev`/`build` roda com
 * `NEXT_PRIVATE_LOCAL_WEBPACK=true`, exigido pelo `@module-federation/nextjs-mf`.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  webpack(config) {
    config.plugins.push(
      new NextFederationPlugin({
        name: 'remote',
        filename: 'static/chunks/remoteEntry.js',
        exposes: {
          './AddressForm': './src/components/AddressForm',
        },
        shared: {},
        extraOptions: {
          exposePages: false,
        },
      }),
    )

    return config
  },
}

module.exports = nextConfig
