import { useCallback, useRef, useState } from 'react'

import { isCepComplete } from './format-cep'
import { fetchAddressByCep, ViaCepError, type ViaCepAddress } from './viacep.service'

export type UseViaCepResult = {
  /** Dispara a busca; ignora CEP incompleto (<8 dígitos). */
  search: (cep: string) => Promise<void>
  data: ViaCepAddress | null
  loading: boolean
  /** Mensagem de erro em pt-BR, ou `null`. */
  error: string | null
}

/**
 * Hook que encapsula a consulta ViaCEP com estados de loading/erro/data.
 * Não guarda estado de negócio — apenas o resultado transitório da busca.
 */
export const useViaCep = (): UseViaCepResult => {
  const [data, setData] = useState<ViaCepAddress | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Evita corrida: apenas a última busca disparada pode aplicar resultado.
  const requestIdRef = useRef(0)

  const search = useCallback(async (cep: string) => {
    if (!isCepComplete(cep)) {
      return
    }

    const requestId = ++requestIdRef.current
    setLoading(true)
    setError(null)

    try {
      const result = await fetchAddressByCep(cep)
      if (requestId === requestIdRef.current) {
        setData(result)
      }
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setData(null)
        setError(err instanceof ViaCepError ? err.message : 'Erro ao buscar o CEP.')
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  return { search, data, loading, error }
}
