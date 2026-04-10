export interface HistoryEntry {
  id: string
  type: 'swap' | 'bridge'
  fromSymbol: string
  toSymbol: string
  fromAmount: string
  toAmount: string
  chainId: number
  chainName: string
  txHash?: string
  status: 'confirmed' | 'pending' | 'failed'
  timestamp: number
  fromChainId?: number
  fromChainName?: string
  toChainId?: number
  toChainName?: string
}

const HISTORY_KEY = 'hanss-history'

export const getHistory = (): HistoryEntry[] => {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    return JSON.parse(raw) as HistoryEntry[]
  } catch {
    return []
  }
}

export const addHistoryEntry = (entry: Omit<HistoryEntry, 'id'>): HistoryEntry => {
  const full: HistoryEntry = { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }
  const history = getHistory()
  history.unshift(full)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 200)))
  return full
}

export const updateHistoryEntry = (id: string, updates: Partial<HistoryEntry>): void => {
  const history = getHistory()
  const idx = history.findIndex(h => h.id === id)
  if (idx !== -1) {
    history[idx] = { ...history[idx], ...updates }
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  }
}

export const clearHistory = (): void => {
  localStorage.removeItem(HISTORY_KEY)
}
