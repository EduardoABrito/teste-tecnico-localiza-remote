import { unmaskCep } from './format-cep'

/** Subconjunto do endereço preenchido pela ViaCEP (mantém number/complement do usuário). */
export type ViaCepAddress = {
  street: string
  neighborhood: string
  city: string
  state: string
}

/** Formato bruto retornado pela API ViaCEP. */
type ViaCepResponse = {
  cep?: string
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
  erro?: boolean | string
}

export type ViaCepErrorReason = 'invalid_cep' | 'not_found' | 'network' | 'timeout'

/** Erro tipado do serviço ViaCEP, com mensagem em pt-BR pronta para exibição. */
export class ViaCepError extends Error {
  readonly reason: ViaCepErrorReason

  constructor(reason: ViaCepErrorReason, message: string) {
    super(message)
    this.name = 'ViaCepError'
    this.reason = reason
  }
}

const VIACEP_BASE_URL = 'https://viacep.com.br/ws'
const DEFAULT_TIMEOUT_MS = 8000

/**
 * Busca um endereço na ViaCEP a partir de um CEP (mascarado ou não).
 * Sucesso → `ViaCepAddress`. Falha → lança `ViaCepError` com motivo tipado.
 */
export const fetchAddressByCep = async (rawCep: string, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<ViaCepAddress> => {
  const cep = unmaskCep(rawCep)

  if (cep.length !== 8) {
    throw new ViaCepError('invalid_cep', 'CEP inválido. Informe os 8 dígitos.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  let response: Response
  try {
    response = await fetch(`${VIACEP_BASE_URL}/${cep}/json/`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ViaCepError('timeout', 'Tempo de busca do CEP esgotado. Tente novamente.')
    }
    throw new ViaCepError('network', 'Não foi possível consultar o CEP. Verifique sua conexão.')
  } finally {
    clearTimeout(timeout)
  }

  if (!response.ok) {
    throw new ViaCepError('not_found', 'CEP não encontrado.')
  }

  const data = (await response.json()) as ViaCepResponse

  // ViaCEP responde 200 com `{ erro: true }` para CEP inexistente.
  if (data.erro) {
    throw new ViaCepError('not_found', 'CEP não encontrado.')
  }

  return {
    street: data.logradouro ?? '',
    neighborhood: data.bairro ?? '',
    city: data.localidade ?? '',
    state: data.uf ?? '',
  }
}
