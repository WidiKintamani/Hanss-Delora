import { createPublicClient, http, formatUnits, fallback, type PublicClient, type Chain } from 'viem'
import type { DeloraToken } from './delora'

const clientCache: Record<number, PublicClient> = {}

interface ChainForClient {
  id: number
  rpcUrls?: string[]
  nativeToken?: { decimals?: number }
}

const getPublicClient = (chain: ChainForClient): PublicClient => {
  if (!clientCache[chain.id]) {
    const urls = chain.rpcUrls || []
    const transports = urls.map((url: string) => http(url))
    clientCache[chain.id] = createPublicClient({
      transport: transports.length > 1 ? fallback(transports) : (transports[0] || http()),
      chain: { id: chain.id } as Chain
    })
  }
  return clientCache[chain.id]
}

const ERC20_ABI = [{
  name: 'balanceOf', type: 'function', stateMutability: 'view',
  inputs: [{ name: 'account', type: 'address' }],
  outputs: [{ name: '', type: 'uint256' }]
}] as const

export const getEVMNativeBalance = async (walletAddress: string, chain: ChainForClient): Promise<string> => {
  try {
    const client = getPublicClient(chain)
    const raw = await client.getBalance({ address: walletAddress as `0x${string}` })
    return formatUnits(raw, chain.nativeToken?.decimals || 18)
  } catch {
    return '0'
  }
}

export const getERC20Balance = async (walletAddress: string, token: DeloraToken, chain: ChainForClient): Promise<string> => {
  try {
    const client = getPublicClient(chain)
    const raw = await client.readContract({
      address: token.address as `0x${string}`,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [walletAddress as `0x${string}`]
    })
    return formatUnits(raw, token.decimals)
  } catch {
    return '0'
  }
}

export const fetchTokenBalance = async (walletAddress: string, token: DeloraToken, chain: ChainForClient): Promise<string> => {
  if (!walletAddress || !token || !chain) return '0'
  if (token.address === '0x0000000000000000000000000000000000000000') {
    return getEVMNativeBalance(walletAddress, chain)
  }
  return getERC20Balance(walletAddress, token, chain)
}
