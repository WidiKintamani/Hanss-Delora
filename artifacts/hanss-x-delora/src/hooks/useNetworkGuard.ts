import { useSwitchChain, useChainId } from 'wagmi'
import type { DeloraChain } from '../services/delora'

export const useNetworkGuard = () => {
  const { switchChainAsync } = useSwitchChain()
  const currentChainId = useChainId()

  const ensureCorrectNetwork = async (requiredChainId: number, chainData?: DeloraChain): Promise<boolean> => {
    if (currentChainId === requiredChainId) return true
    try {
      await switchChainAsync({ chainId: requiredChainId })
      return true
    } catch {
      try {
        if (window.ethereum && chainData) {
          await (window.ethereum as { request: (args: unknown) => Promise<unknown> }).request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: chainData.idHex || `0x${requiredChainId.toString(16)}`,
              chainName: chainData.name,
              nativeCurrency: {
                name: chainData.nativeToken?.name || '',
                symbol: chainData.nativeToken?.symbol || '',
                decimals: chainData.nativeToken?.decimals || 18
              },
              rpcUrls: chainData.rpcUrls || [],
              blockExplorerUrls: chainData.blockExplorerUrls ? [chainData.blockExplorerUrls] : []
            }]
          })
          return true
        }
      } catch (err) {
        throw new Error(`Please add ${chainData?.name || 'the required'} network to your wallet manually.`)
      }
      return false
    }
  }

  return { ensureCorrectNetwork, currentChainId }
}
