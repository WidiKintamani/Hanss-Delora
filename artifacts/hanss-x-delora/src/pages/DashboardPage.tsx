import { useEffect, useRef } from 'react'
import { useAccount, useChainId } from 'wagmi'
import { getHistory } from '../utils/history'
import { ExternalLinkIcon } from '../components/Icons'
import { animateEnter } from '../utils/animate'

interface DashboardPageProps {
  chainName?: string
}

export function DashboardPage({ chainName }: DashboardPageProps) {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const containerRef = useRef<HTMLDivElement>(null)

  const history = getHistory()
  const swaps = history.filter(h => h.type === 'swap').length
  const bridges = history.filter(h => h.type === 'bridge').length

  useEffect(() => {
    animateEnter(containerRef.current)
  }, [])

  const stats = [
    { label: 'Total Swapped', value: swaps.toString(), sub: 'transactions' },
    { label: 'Total Bridged', value: bridges.toString(), sub: 'transactions' },
    { label: 'Transactions', value: history.length.toString(), sub: 'all time' },
    { label: 'Connected Chain', value: chainName || (chainId ? `Chain ${chainId}` : 'None'), sub: isConnected ? (address ? `${address.slice(0,6)}...${address.slice(-4)}` : '') : 'Not connected' },
  ]

  const recent = history.slice(0, 10)

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="animate-card">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Dashboard</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Your cross-chain activity overview</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="animate-card p-5 rounded-xl" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="text-xs font-medium mb-2" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</div>
            <div className="text-2xl font-semibold truncate" style={{ color: 'var(--foreground)' }}>{stat.value}</div>
            <div className="text-xs mt-1 truncate" style={{ color: '#6b6b8a' }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      <div className="animate-card rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Recent Transactions</h2>
        </div>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16" style={{ color: 'var(--muted-foreground)' }}>
            <p className="text-sm">No transactions yet</p>
            <p className="text-xs mt-1">Start swapping or bridging to see your history</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Type', 'From', 'To', 'Chain', 'Time', 'Status', 'Tx'].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-medium text-xs" style={{ color: 'var(--muted-foreground)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map(tx => (
                    <tr key={tx.id} className="border-b hover:opacity-80 transition-opacity" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: tx.type === 'swap' ? 'rgba(127,119,221,0.15)' : 'rgba(79,142,247,0.15)', color: tx.type === 'swap' ? '#7f77dd' : '#4f8ef7' }}>{tx.type}</span>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs" style={{ color: 'var(--foreground)' }}>{tx.fromAmount} {tx.fromSymbol}</td>
                      <td className="px-5 py-3 font-mono text-xs" style={{ color: 'var(--foreground)' }}>{tx.toAmount} {tx.toSymbol}</td>
                      <td className="px-5 py-3 text-xs" style={{ color: 'var(--muted-foreground)' }}>{tx.chainName}</td>
                      <td className="px-5 py-3 text-xs" style={{ color: 'var(--muted-foreground)' }}>{new Date(tx.timestamp).toLocaleDateString()}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: tx.status === 'confirmed' ? 'rgba(46,204,113,0.15)' : tx.status === 'pending' ? 'rgba(243,156,18,0.15)' : 'rgba(231,76,60,0.15)', color: tx.status === 'confirmed' ? '#2ecc71' : tx.status === 'pending' ? '#f39c18' : '#e74c3c' }}>{tx.status}</span>
                      </td>
                      <td className="px-5 py-3">
                        {tx.txHash ? (
                          <a href={`https://etherscan.io/tx/${tx.txHash}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs hover:opacity-80" style={{ color: '#7f77dd' }}>
                            {tx.txHash.slice(0, 8)}...<ExternalLinkIcon size={10} />
                          </a>
                        ) : <span style={{ color: 'var(--muted-foreground)' }}>-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              {recent.map(tx => (
                <div key={tx.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: tx.type === 'swap' ? 'rgba(127,119,221,0.15)' : 'rgba(79,142,247,0.15)', color: tx.type === 'swap' ? '#7f77dd' : '#4f8ef7' }}>{tx.type}</span>
                    <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ background: tx.status === 'confirmed' ? 'rgba(46,204,113,0.15)' : tx.status === 'pending' ? 'rgba(243,156,18,0.15)' : 'rgba(231,76,60,0.15)', color: tx.status === 'confirmed' ? '#2ecc71' : tx.status === 'pending' ? '#f39c18' : '#e74c3c' }}>{tx.status}</span>
                  </div>
                  <div className="text-sm font-mono" style={{ color: 'var(--foreground)' }}>{tx.fromAmount} {tx.fromSymbol} to {tx.toAmount} {tx.toSymbol}</div>
                  <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    <span>{tx.chainName}</span>
                    <span>{new Date(tx.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
