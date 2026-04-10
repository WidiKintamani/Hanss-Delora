import { useState, useRef, useEffect } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount, useBalance, useDisconnect, useConfig, useChainId } from 'wagmi'
import { formatUSD } from '../utils/amounts'

export function CustomConnectButton() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const config = useConfig()
  const { disconnect } = useDisconnect()
  const { data: balanceData } = useBalance({ address })
  
  const [isOpen, setIsOpen] = useState(false)
  const [nativePrice, setNativePrice] = useState(3000) // Default fallback
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Simple fetch for native token price (ETH used as proxy for testnets/simplicity if Binance is handy)
    fetch('https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT')
      .then(res => res.json())
      .then(data => {
        if (data && data.price) setNativePrice(parseFloat(data.price))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleCopy = () => {
    if (address) navigator.clipboard.writeText(address)
    setIsOpen(false)
  }

  const handleDisconnect = () => {
    disconnect()
    setIsOpen(false)
  }

  const usdValue = balanceData ? parseFloat(balanceData.formatted) * nativePrice : 0
  const formattedUsd = `$${formatUSD(usdValue)}`
  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''
  const avatarUrl = address ? `https://effigy.im/a/${address}.svg` : ''
  
  const currentChain = config.chains.find(c => c.id === chainId)
  const explorerUrl = currentChain?.blockExplorers?.default?.url || 'https://etherscan.io'

  return (
    <ConnectButton.Custom>
      {({ account, chain, openConnectModal, mounted }) => {
        const ready = mounted
        const connected = ready && account && chain

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: { opacity: 0, pointerEvents: 'none', userSelect: 'none' },
            })}
            className="relative"
            ref={ref}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    type="button"
                    className="px-5 py-2 rounded-full font-semibold text-sm transition-all hover:opacity-90"
                    style={{ background: 'var(--primary)', color: 'white', boxShadow: '0 4px 12px rgba(127,119,221,0.2)' }}
                  >
                    Connect Wallet
                  </button>
                )
              }

              return (
                <div>
                  <button
                    onClick={() => setIsOpen(!isOpen)}
                    type="button"
                    className="flex items-center rounded-full text-sm font-medium transition-all hover:opacity-80"
                    style={{ 
                      background: 'var(--card)', 
                      border: '1px solid rgba(127,119,221,0.3)',
                      color: 'var(--foreground)',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                    }}
                  >
                    <div className="flex items-center gap-2 pl-1 pr-3 py-1">
                      <img src={avatarUrl} alt="avatar" className="w-6 h-6 rounded-full bg-[var(--input-bg)]" />
                      <span>{formattedUsd}</span>
                    </div>
                    <div className="h-4 w-px" style={{ background: 'var(--border)' }} />
                    <div className="px-3 py-1" style={{ color: 'var(--primary)' }}>
                      {shortAddress}
                    </div>
                  </button>

                  {isOpen && (
                    <div 
                      className="absolute right-0 top-full mt-3 w-64 rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2"
                      style={{ 
                        background: 'var(--card)', 
                        border: '1px solid var(--border)',
                        boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
                      }}
                    >
                      <div className="p-5 flex flex-col items-center border-b" style={{ borderColor: 'var(--border)' }}>
                        <img src={avatarUrl} alt="avatar" className="w-12 h-12 rounded-full mb-3 shadow-sm bg-[var(--input-bg)]" />
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-base" style={{ color: 'var(--foreground)' }}>{shortAddress}</span>
                          <button onClick={handleCopy} className="hover:opacity-70 transition-opacity" style={{ color: 'var(--muted-foreground)' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M8 4V16C8 17.1046 8.89543 18 10 18H20C21.1046 18 22 17.1046 22 16V4C22 2.89543 21.1046 2 20 2H10C8.89543 2 8 2.89543 8 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M16 18V20C16 21.1046 15.1046 22 14 22H4C2.89543 22 2 21.1046 2 20V8C2 6.89543 2.89543 6 4 6H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                        </div>
                        <div className="text-2xl font-bold mt-2" style={{ color: 'var(--foreground)' }}>
                          {formattedUsd}
                        </div>
                      </div>

                      <div className="p-2 space-y-1">
                        <a 
                          href={address ? `${explorerUrl}/address/${address}` : explorerUrl}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-colors hover:bg-[var(--input-bg)]"
                          style={{ color: 'var(--foreground)' }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--muted-foreground)' }}>
                            <path d="M10 6H6C4.89543 6 4 6.89543 4 8V18C4 19.1046 4.89543 20 6 20H16C17.1046 20 18 19.1046 18 18V14M14 4H20M20 4V10M20 4L10 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          View on Explorer
                        </a>
                        <button 
                          onClick={handleCopy}
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-colors hover:bg-[var(--input-bg)]"
                          style={{ color: 'var(--foreground)' }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ color: 'var(--muted-foreground)' }}>
                            <path d="M8 4V16C8 17.1046 8.89543 18 10 18H20C21.1046 18 22 17.1046 22 16V4C22 2.89543 21.1046 2 20 2H10C8.89543 2 8 2.89543 8 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M16 18V20C16 21.1046 15.1046 22 14 22H4C2.89543 22 2 21.1046 2 20V8C2 6.89543 2.89543 6 4 6H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          Copy Address
                        </button>
                        <button 
                          onClick={handleDisconnect}
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium rounded-xl transition-colors hover:bg-red-500/10"
                          style={{ color: 'var(--destructive)' }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M17 16L21 12M21 12L17 8M21 12H9M13 16V17C13 18.6569 11.6569 20 10 20H6C4.34315 20 3 18.6569 3 17V7C3 5.34315 4.34315 4 6 4H10C11.6569 4 13 5.34315 13 7V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          Disconnect
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
