import { formatUnits } from 'viem'

export const toRawAmount = (humanAmount: string, decimals: number): string => {
  if (!humanAmount || isNaN(parseFloat(humanAmount))) return '0'
  const factor = BigInt(10) ** BigInt(decimals)
  const [whole, frac = ''] = humanAmount.toString().split('.')
  const fracPadded = frac.padEnd(decimals, '0').slice(0, decimals)
  return (BigInt(whole || '0') * factor + BigInt(fracPadded || '0')).toString()
}

export const fromRawAmount = (rawAmount: string, decimals: number): string => {
  try {
    return formatUnits(BigInt(rawAmount), decimals)
  } catch {
    return '0'
  }
}

export const sanitizeAmount = (value: string): string => {
  const cleaned = value.replace(/[^0-9.]/g, '')
  const parts = cleaned.split('.')
  if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('')
  return cleaned
}

export const formatAmount = (value: string | number, maxDecimals = 6): string => {
  const n = parseFloat(String(value))
  if (isNaN(n) || n < 0) return '0'
  return Number(n.toFixed(maxDecimals)).toString()
}

export const formatUSD = (value: string | number): string => {
  const n = parseFloat(String(value))
  if (isNaN(n) || n < 0) return '0.00'
  return n.toFixed(2)
}
