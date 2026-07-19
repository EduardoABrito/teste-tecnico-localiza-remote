/**
 * Contrato de endereço — FONTE DA VERDADE do microfrontend Remote.
 *
 * O Host (`teste-tecnico-localiza-host`) espelha estes tipos em seu próprio
 * repositório. Qualquer mudança aqui precisa ser refletida lá manualmente,
 * pois os repositórios são independentes e integram apenas em runtime via
 * Module Federation. Não altere o formato sem alinhar com o Host.
 */

export type Address = {
  /** CEP mascarado, formato `12345-678`. */
  zipCode: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  /** ViaCEP `localidade`. */
  city: string
  /** ViaCEP `uf`, 2 letras. */
  state: string
}

/** Mensagens de erro por campo, injetadas pelo Host (validação zod). */
export type AddressFormErrors = Partial<Record<keyof Address, string>>

/** Locales suportados pelo Remote. O Host só informa qual usar — a tradução mora aqui. */
export type AddressFormLocale = 'pt-BR' | 'en-US'

/** Textos exibidos pelo formulário — dicionário interno, ver `./locales.ts`. */
export type AddressFormLabels = {
  zipCode: string
  zipCodePlaceholder: string
  zipCodeDescription: string
  zipCodeSearching: string
  street: string
  streetPlaceholder: string
  number: string
  numberPlaceholder: string
  complement: string
  complementPlaceholder: string
  neighborhood: string
  neighborhoodPlaceholder: string
  city: string
  cityPlaceholder: string
  state: string
  statePlaceholder: string
}

export type AddressFormProps = {
  value: Address
  onChange: (address: Address) => void
  disabled?: boolean
  errors?: AddressFormErrors
  /** Locale a usar. Default `'pt-BR'` — mantém a demo standalone do Remote funcional. */
  locale?: AddressFormLocale
}

/** Endereço vazio — útil para inicializar estado controlado. */
export const emptyAddress: Address = {
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
}
