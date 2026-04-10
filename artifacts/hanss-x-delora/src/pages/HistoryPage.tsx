import { useEffect, useState } from 'react'
import { useConfig } from 'wagmi'
import { getHistory } from '../utils/history'
import { ExternalLinkIcon } from '../components/Icons'

type Filter = 'all' | 'swap' | 'bridge' | 'confirmed' | 'pending'

export function HistoryPage() {
  const config = useConfig()
  const [filter, setFilter] = useState<Filter>('all')

  const allHistory = getHistory()

  const getExplorerUrl = (chainId: number, hash: string) => {
    const chain = config.chains.find(c => c.id === chainId)
    const baseUrl = chain?.blockExplorers?.default?.url || 'https://etherscan.io'
    return `${baseUrl}/tx/${hash}`
  }

  const filtered = allHistory.filter(h => {
    if (filter === 'swap') return h.type === 'swap'
    if (filter === 'bridge') return h.type === 'bridge'
    if (filter === 'confirmed') return h.status === 'confirmed'
    if (filter === 'pending') return h.status === 'pending'
    return true
  })

  useEffect(() => {
  }, [])

  const FILTERS: { label: string; value: Filter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Swap', value: 'swap' },
    { label: 'Bridge', value: 'bridge' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Pending', value: 'pending' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>History</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Your past swap and bridge transactions</p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all"
            style={{ background: filter === f.value ? '#7f77dd' : 'var(--input-bg)', color: filter === f.value ? '#fff' : 'var(--muted-foreground)', border: `1px solid ${filter === f.value ? '#7f77dd' : 'var(--border)'}` }}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" style={{ color: 'var(--muted-foreground)' }}>
            <p className="text-sm">No transactions found</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Type', 'From', 'To', 'Chain', 'Time', 'Status', 'Tx Hash'].map(h => (
                      <th key={h} className="text-left px-5 py-3 font-medium text-sm" style={{ color: 'var(--muted-foreground)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(tx => (
                    <tr key={tx.id} className="border-b hover:opacity-80" style={{ borderColor: 'var(--border)' }}>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded text-sm font-medium" style={{ background: tx.type === 'swap' ? 'rgba(127,119,221,0.15)' : 'rgba(79,142,247,0.15)', color: tx.type === 'swap' ? '#7f77dd' : '#4f8ef7' }}>{tx.type}</span>
                      </td>
                      <td className="px-5 py-3 font-mono text-sm" style={{ color: 'var(--foreground)' }}>{tx.fromAmount} {tx.fromSymbol}</td>
                      <td className="px-5 py-3 font-mono text-sm" style={{ color: 'var(--foreground)' }}>{tx.toAmount} {tx.toSymbol}</td>
                      <td className="px-5 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>{tx.chainName}</td>
                      <td className="px-5 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>{new Date(tx.timestamp).toLocaleString()}</td>
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded text-sm font-medium" style={{ background: tx.status === 'confirmed' ? 'rgba(46,204,113,0.15)' : tx.status === 'pending' ? 'rgba(243,156,18,0.15)' : 'rgba(231,76,60,0.15)', color: tx.status === 'confirmed' ? '#2ecc71' : tx.status === 'pending' ? '#f39c18' : '#e74c3c' }}>{tx.status}</span>
                      </td>
                      <td className="px-5 py-3">
                        {tx.txHash ? (
                          <a href={getExplorerUrl(tx.chainId, tx.txHash)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm hover:opacity-80" style={{ color: '#7f77dd' }}>
                            {tx.txHash.slice(0, 10)}...<ExternalLinkIcon size={10} />
                          </a>
                        ) : <span style={{ color: 'var(--muted-foreground)' }}>-</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="md:hidden divide-y" style={{ borderColor: 'var(--border)' }}>
              {filtered.map(tx => (
                <div key={tx.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-sm font-medium" style={{ background: tx.type === 'swap' ? 'rgba(127,119,221,0.15)' : 'rgba(79,142,247,0.15)', color: tx.type === 'swap' ? '#7f77dd' : '#4f8ef7' }}>{tx.type}</span>
                    <span className="px-2 py-0.5 rounded text-sm font-medium" style={{ background: tx.status === 'confirmed' ? 'rgba(46,204,113,0.15)' : tx.status === 'pending' ? 'rgba(243,156,18,0.15)' : 'rgba(231,76,60,0.15)', color: tx.status === 'confirmed' ? '#2ecc71' : tx.status === 'pending' ? '#f39c18' : '#e74c3c' }}>{tx.status}</span>
                  </div>
                  <div className="text-sm font-mono" style={{ color: 'var(--foreground)' }}>{tx.fromAmount} {tx.fromSymbol} to {tx.toAmount} {tx.toSymbol}</div>
                  <div className="flex items-center justify-between text-sm" style={{ color: 'var(--muted-foreground)' }}>
                    <span>{tx.chainName}</span>
                    <span>{new Date(tx.timestamp).toLocaleString()}</span>
                  </div>
                  {tx.txHash && (
                    <a href={getExplorerUrl(tx.chainId, tx.txHash)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm" style={{ color: '#7f77dd' }}>
                      {tx.txHash.slice(0, 12)}...<ExternalLinkIcon size={10} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
