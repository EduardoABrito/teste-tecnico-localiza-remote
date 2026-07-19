/**
 * Utilidades de máscara de CEP no formato `#####-###`.
 * Sem dependências externas — apenas manipulação de string.
 */

/** Remove tudo que não for dígito e limita a 8 caracteres. */
export const unmaskCep = (value: string): string => value.replace(/\D/g, '').slice(0, 8)

/**
 * Aplica a máscara `#####-###` de forma progressiva.
 * Aceita entrada parcial sem quebrar: `'123'` → `'123'`, `'123456'` → `'12345-6'`.
 */
export const formatCep = (value: string): string => {
  const digits = unmaskCep(value)

  if (digits.length <= 5) {
    return digits
  }

  return `${digits.slice(0, 5)}-${digits.slice(5)}`
}

/** `true` quando o CEP possui os 8 dígitos completos. */
export const isCepComplete = (value: string): boolean => unmaskCep(value).length === 8
