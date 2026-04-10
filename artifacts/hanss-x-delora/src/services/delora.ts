const API_URL = '/api/delora'

let cachedChains: DeloraChain[] | null = null
let cachedTokens: Record<string, DeloraToken[]> | null = null

export interface DeloraChain {
  id: number
  name: string
  idHex?: string
  nativeToken?: DeloraToken
  logoURI?: string
  rpcUrls?: string[]
  blockExplorerUrls?: string
  type?: string
}

export interface DeloraToken {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI?: string
  chainId?: number
}

export interface DeloraFeeBreakdown {
  type: string
  amount: string
  currencySymbol: string
  currencyAddress: string
  chainId: number
  decimals: number
  amountUsd?: string
}

export interface DeloraQuote {
  inputAmount?: string
  outputAmount?: string
  adapter?: string
  fees?: {
    total?: { amount: string; currencySymbol: string; decimals: number; amountUsd?: string }
    breakdown?: DeloraFeeBreakdown[]
    totalUsd?: string
  }
  gas?: { maxFeePerGas?: string; maxPriorityFeePerGas?: string }
  calldata?: {
    to: string
    data: string
    value: string
    chainId?: number
    from?: string
    allowanceTarget?: string
  }
  steps?: { tool?: string; toolDetails?: { name?: string } }[]
  estimatedTime?: number
  priceImpact?: number
}

const getHeaders = () => ({
  'x-api-key': import.meta.env.VITE_DELORA_API_KEY || ''
})

export const fetchChains = async (): Promise<DeloraChain[]> => {
  if (cachedChains) return cachedChains
  try {
    const res = await fetch(`${API_URL}/chains`, { headers: getHeaders() })
    if (!res.ok) return []
    const data = await res.json()
    cachedChains = data.chains || []
    return cachedChains!
  } catch {
    return []
  }
}

export const fetchTokens = async (): Promise<Record<string, DeloraToken[]>> => {
  if (cachedTokens) return cachedTokens
  try {
    const res = await fetch(`${API_URL}/tokens?chainTypes=EVM`, { headers: getHeaders() })
    if (!res.ok) return {}
    cachedTokens = await res.json()
    return cachedTokens!
  } catch {
    return {}
  }
}

export const getTokensByChain = (chainId: number): DeloraToken[] => {
  const fromApi = cachedTokens?.[String(chainId)] || []
  const chain = cachedChains?.find(c => c.id === Number(chainId))
  const native = chain?.nativeToken ? [chain.nativeToken] : []
  const erc20s = fromApi.filter(t => t.address !== '0x0000000000000000000000000000000000000000')
  return [...native, ...erc20s]
}

export interface FetchQuoteParams {
  originChainId: number
  destinationChainId: number
  originCurrency: string
  destinationCurrency: string
  senderAddress: string
  receiverAddress: string
  amount: string
  slippage?: number
}

export const fetchQuote = async (params: FetchQuoteParams): Promise<DeloraQuote> => {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) query.append(key, String(value))
  }
  const res = await fetch(`${API_URL}/quotes?${query.toString()}`, { headers: getHeaders() })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    const messages: Record<number, string> = {
      400: (err as { message?: string }).message || 'Invalid parameters.',
      422: (err as { message?: string }).message || 'No route found for this pair.',
      429: 'Rate limit reached. Please wait.',
      500: (err as { message?: string }).message || 'Delora API error. Try again.'
    }
    throw new Error(messages[res.status] || 'Unknown error.')
  }
  return res.json()
}

export const getGasFeeUsd = (quote: DeloraQuote): string | undefined => {
  const gasFee = quote.fees?.breakdown?.find(b => b.type === 'gas')
  return gasFee?.amountUsd
}

export const getTotalFeeUsd = (quote: DeloraQuote): string | undefined => {
  return quote.fees?.totalUsd
}
