import { useCallback, useEffect, useState } from 'react'

import { Description, FieldError, Input, Label, Spinner, TextField } from '@heroui/react'

import type { Address, AddressFormProps } from './address.types'
import { formatCep, isCepComplete, unmaskCep } from './format-cep'
import { ADDRESS_FORM_LOCALES } from './locales'
import { useViaCep } from './use-viacep'

/**
 * Bloco de endereço controlado, exposto via Module Federation como `remote/AddressForm`.
 *
 * - 100% controlado: todo estado sobe pelo `onChange(Address)`.
 * - Ao completar os 8 dígitos do CEP (ou no blur), consulta a ViaCEP e
 *   autopreenche street/neighborhood/city/state, mantendo number/complement
 *   editáveis pelo usuário.
 * - Não guarda estado de negócio; apenas o estado transitório da busca (loading/erro).
 * - i18n é interno ao Remote (`./locales.ts`); o Host só informa `locale` via
 *   prop (i18n não cruza a fronteira do MF por Context). Sem a prop, cai em
 *   `'pt-BR'` — mantém a demo standalone ok.
 */
export const AddressForm = ({ value, onChange, disabled = false, errors, locale = 'pt-BR' }: AddressFormProps) => {
  const text = ADDRESS_FORM_LOCALES[locale]
  const { search, data, loading, error } = useViaCep()

  // Guarda o último CEP já buscado para evitar disparos repetidos.
  const [lastSearchedCep, setLastSearchedCep] = useState('')

  const patch = useCallback(
    (partial: Partial<Address>) => {
      onChange({ ...value, ...partial })
    },
    [onChange, value],
  )

  // Aplica o resultado da ViaCEP ao endereço controlado quando chega.
  useEffect(() => {
    if (!data) {
      return
    }
    onChange({
      ...value,
      street: data.street,
      neighborhood: data.neighborhood,
      city: data.city,
      state: data.state,
    })
    // Aplica apenas quando `data` muda; `value`/`onChange` não devem re-disparar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const triggerSearch = useCallback(
    (cep: string) => {
      if (!isCepComplete(cep) || disabled) {
        return
      }
      const normalized = unmaskCep(cep)
      if (normalized === lastSearchedCep) {
        return
      }
      setLastSearchedCep(normalized)
      void search(cep)
    },
    [disabled, lastSearchedCep, search],
  )

  const handleZipCodeChange = useCallback(
    (raw: string) => {
      const masked = formatCep(raw)
      patch({ zipCode: masked })
      if (isCepComplete(masked)) {
        triggerSearch(masked)
      } else {
        setLastSearchedCep('')
      }
    },
    [patch, triggerSearch],
  )

  const zipCodeError = error ?? errors?.zipCode

  return (
    <div className="flex flex-col gap-4">
      <TextField
        value={value.zipCode}
        onChange={handleZipCodeChange}
        onBlur={() => triggerSearch(value.zipCode)}
        isDisabled={disabled}
        isInvalid={Boolean(zipCodeError)}
        className="max-w-[220px]"
      >
        <Label>{text.zipCode}</Label>
        <div className="relative">
          <Input placeholder={text.zipCodePlaceholder} inputMode="numeric" autoComplete="postal-code" />
          {loading ? (
            <span className="absolute inset-y-0 right-3 flex items-center">
              <Spinner size="sm" aria-label={text.zipCodeSearching} />
            </span>
          ) : null}
        </div>
        {zipCodeError ? <FieldError>{zipCodeError}</FieldError> : <Description>{text.zipCodeDescription}</Description>}
      </TextField>

      <TextField
        value={value.street}
        onChange={(street) => patch({ street })}
        isDisabled={disabled}
        isInvalid={Boolean(errors?.street)}
      >
        <Label>{text.street}</Label>
        <Input placeholder={text.streetPlaceholder} autoComplete="address-line1" />
        {errors?.street ? <FieldError>{errors.street}</FieldError> : null}
      </TextField>

      <div className="flex gap-4">
        <TextField
          value={value.number}
          onChange={(number) => patch({ number })}
          isDisabled={disabled}
          isInvalid={Boolean(errors?.number)}
          className="max-w-[140px]"
        >
          <Label>{text.number}</Label>
          <Input placeholder={text.numberPlaceholder} inputMode="numeric" />
          {errors?.number ? <FieldError>{errors.number}</FieldError> : null}
        </TextField>

        <TextField
          value={value.complement ?? ''}
          onChange={(complement) => patch({ complement })}
          isDisabled={disabled}
          className="flex-1"
        >
          <Label>{text.complement}</Label>
          <Input placeholder={text.complementPlaceholder} autoComplete="address-line2" />
        </TextField>
      </div>

      <TextField
        value={value.neighborhood}
        onChange={(neighborhood) => patch({ neighborhood })}
        isDisabled
        isInvalid={Boolean(errors?.neighborhood)}
      >
        <Label>{text.neighborhood}</Label>
        <Input placeholder={text.neighborhoodPlaceholder} autoComplete="address-level3" />
        {errors?.neighborhood ? <FieldError>{errors.neighborhood}</FieldError> : null}
      </TextField>

      <div className="flex gap-4">
        <TextField
          value={value.city}
          onChange={(city) => patch({ city })}
          isDisabled
          isInvalid={Boolean(errors?.city)}
          className="flex-1"
        >
          <Label>{text.city}</Label>
          <Input placeholder={text.cityPlaceholder} autoComplete="address-level2" />
          {errors?.city ? <FieldError>{errors.city}</FieldError> : null}
        </TextField>

        <TextField
          value={value.state}
          onChange={(state) => patch({ state: state.toUpperCase().slice(0, 2) })}
          isDisabled
          isInvalid={Boolean(errors?.state)}
          className="max-w-[100px]"
        >
          <Label>{text.state}</Label>
          <Input placeholder={text.statePlaceholder} maxLength={2} autoComplete="address-level1" />
          {errors?.state ? <FieldError>{errors.state}</FieldError> : null}
        </TextField>
      </div>
    </div>
  )
}

export default AddressForm
