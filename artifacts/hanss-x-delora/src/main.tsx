import '@rainbow-me/rainbowkit/styles.css'
import './index.css'
import React, { useState, useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { RainbowKitProvider, getDefaultConfig, darkTheme, lightTheme } from '@rainbow-me/rainbowkit'
import { WagmiProvider } from 'wagmi'
import {
  mainnet, arbitrum, optimism, base, polygon, bsc, avalanche,
  celo, gnosis, blast, scroll, linea, mantle
} from 'wagmi/chains'
import { defineChain } from 'viem'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import App from './App'
import ErrorBoundary from './components/ErrorBoundary'

const soneium = defineChain({ id: 1868, name: 'Soneium', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.soneium.org/'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://soneium.blockscout.com' } } })
const sonic = defineChain({ id: 146, name: 'Sonic', nativeCurrency: { name: 'S', symbol: 'S', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.soniclabs.com'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://explorer.soniclabs.com' } } })
const monad = defineChain({ id: 143, name: 'Monad', nativeCurrency: { name: 'Monad', symbol: 'MON', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.monad.xyz'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://monadscan.com' } } })
const berachain = defineChain({ id: 80094, name: 'Berachain', nativeCurrency: { name: 'BERA', symbol: 'BERA', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.berachain.com'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://berascan.com' } } })
const hyperEVM = defineChain({ id: 999, name: 'HyperEVM', nativeCurrency: { name: 'HYPE', symbol: 'HYPE', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.hyperliquid.xyz/evm'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://hyperevmscan.io' } } })
const unichain = defineChain({ id: 130, name: 'Unichain', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: ['https://mainnet.unichain.org'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://uniscan.xyz' } } })
const worldChain = defineChain({ id: 480, name: 'World Chain', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: ['https://worldchain-mainnet.g.alchemy.com/public'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://worldscan.org' } } })
const inkChain = defineChain({ id: 57073, name: 'Ink', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: ['https://ink.drpc.org'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://explorer.inkonchain.com' } } })
const plasma = defineChain({ id: 9745, name: 'Plasma', nativeCurrency: { name: 'Plasma', symbol: 'XPL', decimals: 18 }, rpcUrls: { default: { http: ['https://rpc.plasma.to'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://plasmascan.to' } } })
const cronos = defineChain({ id: 25, name: 'Cronos', nativeCurrency: { name: 'CRO', symbol: 'CRO', decimals: 18 }, rpcUrls: { default: { http: ['https://evm.cronos.org'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://explorer.cronos.org' } } })
const metis = defineChain({ id: 1088, name: 'Metis', nativeCurrency: { name: 'METIS', symbol: 'METIS', decimals: 18 }, rpcUrls: { default: { http: ['https://andromeda.metis.io'] } }, blockExplorers: { default: { name: 'Explorer', url: 'https://andromeda-explorer.metis.io' } } })

const config = getDefaultConfig({
  appName: 'Hanss X Delora',
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'demo',
  chains: [mainnet, arbitrum, optimism, base, polygon, bsc, avalanche, celo, gnosis, blast, scroll, linea, mantle, soneium, sonic, monad, berachain, hyperEVM, unichain, worldChain, inkChain, plasma, cronos, metis],
})

const queryClient = new QueryClient()

function Root() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('hanss-theme')
    return saved ? saved === 'dark' : true
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    localStorage.setItem('hanss-theme', isDark ? 'dark' : 'light')
  }, [isDark])

  return (
    <ErrorBoundary>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider theme={isDark ? darkTheme({ accentColor: '#7f77dd', accentColorForeground: 'white' }) : lightTheme({ accentColor: '#7f77dd', accentColorForeground: 'white' })}>
            <App isDark={isDark} setIsDark={setIsDark} />
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </ErrorBoundary>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)
