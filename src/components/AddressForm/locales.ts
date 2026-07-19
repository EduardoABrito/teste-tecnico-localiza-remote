import type { AddressFormLabels, AddressFormLocale } from './address.types'

const ptBR: AddressFormLabels = {
  zipCode: 'CEP',
  zipCodePlaceholder: '00000-000',
  zipCodeDescription: 'Digite o CEP para preencher o endereço.',
  zipCodeSearching: 'Buscando CEP',
  street: 'Logradouro',
  streetPlaceholder: 'Rua, avenida...',
  number: 'Número',
  numberPlaceholder: '123',
  complement: 'Complemento',
  complementPlaceholder: 'Apto, bloco (opcional)',
  neighborhood: 'Bairro',
  neighborhoodPlaceholder: 'Bairro',
  city: 'Cidade',
  cityPlaceholder: 'Cidade',
  state: 'Estado',
  statePlaceholder: 'UF',
}

const enUS: AddressFormLabels = {
  zipCode: 'ZIP code',
  zipCodePlaceholder: '00000-000',
  zipCodeDescription: 'Enter the ZIP code to fill in the address.',
  zipCodeSearching: 'Looking up ZIP code',
  street: 'Street',
  streetPlaceholder: 'Street, avenue...',
  number: 'Number',
  numberPlaceholder: '123',
  complement: 'Complement',
  complementPlaceholder: 'Apt, block (optional)',
  neighborhood: 'Neighborhood',
  neighborhoodPlaceholder: 'Neighborhood',
  city: 'City',
  cityPlaceholder: 'City',
  state: 'State',
  statePlaceholder: 'State',
}

/** Dicionário de labels por locale — fonte da verdade do texto do Remote. */
export const ADDRESS_FORM_LOCALES: Record<AddressFormLocale, AddressFormLabels> = {
  'pt-BR': ptBR,
  'en-US': enUS,
}
