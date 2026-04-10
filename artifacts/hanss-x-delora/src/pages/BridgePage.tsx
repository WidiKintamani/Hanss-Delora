import { useEffect, useRef, useState, useCallback } from 'react'
import { useAccount, useChainId, useSendTransaction, usePublicClient } from 'wagmi'
import { fetchChains, fetchTokens, getTokensByChain, fetchQuote, getGasFeeUsd, getTotalFeeUsd, type DeloraChain, type DeloraToken } from '../services/delora'
import { fetchTokenBalance } from '../services/balanceService'
import { toRawAmount, fromRawAmount, sanitizeAmount, formatAmount, formatUSD } from '../utils/amounts'
import { addHistoryEntry, updateHistoryEntry } from '../utils/history'
import { useNetworkGuard } from '../hooks/useNetworkGuard'
import { TokenSelector } from '../components/TokenSelector'
import { ChainSelector } from '../components/ChainSelector'
import { SwapArrowIcon, GearIcon } from '../components/Icons'
import { toast } from 'sonner'
import type { DeloraQuote } from '../services/delora'

interface BridgePageProps {
  slippage: number
}

export function BridgePage({ slippage }: BridgePageProps) {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { sendTransactionAsync } = useSendTransaction()
  const publicClient = usePublicClient()
  const { ensureCorrectNetwork } = useNetworkGuard()

  const [chains, setChains] = useState<DeloraChain[]>([])
  const [fromChain, setFromChain] = useState<DeloraChain | undefined>()
  const [toChain, setToChain] = useState<DeloraChain | undefined>()
  const [fromTokens, setFromTokens] = useState<DeloraToken[]>([])
  const [toTokens, setToTokens] = useState<DeloraToken[]>([])
  const [fromToken, setFromToken] = useState<DeloraToken | undefined>()
  const [toToken, setToToken] = useState<DeloraToken | undefined>()
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [fromBalance, setFromBalance] = useState('0')
  const [quote, setQuote] = useState<DeloraQuote | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [quoteError, setQuoteError] = useState('')
  const [bridging, setBridging] = useState(false)
  const [txHash, setTxHash] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    await Promise.all([fetchChains(), fetchTokens()])
    const c = await fetchChains()
    setChains(c)
    if (c.length >= 2) {
      const fc = c.find(ch => ch.id === chainId) || c[0]
      const tc = c.find(ch => ch.id !== fc.id) || c[1]
      setFromChain(fc)
      setToChain(tc)
      setFromTokens(getTokensByChain(fc.id))
      setToTokens(getTokensByChain(tc.id))
    }
  }

  useEffect(() => {
    if (fromToken && fromChain && address) {
      fetchTokenBalance(address, fromToken, fromChain).then(b => setFromBalance(b))
    }
  }, [fromToken, fromChain, address])

  const fetchQuoteDebounced = useCallback((amount: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!amount || !fromToken || !toToken || !fromChain || !toChain) return
    if (fromChain.id === toChain.id) { setQuoteError('From and To chains must be different.'); return }
    const raw = toRawAmount(amount, fromToken.decimals)
    if (raw === '0') return

    debounceRef.current = setTimeout(async () => {
      setQuoteLoading(true)
      setQuoteError('')
      try {
        const q = await fetchQuote({
          originChainId: fromChain.id,
          destinationChainId: toChain.id,
          originCurrency: fromToken.address,
          destinationCurrency: toToken.address,
          senderAddress: address || '0x0000000000000000000000000000000000000001',
          receiverAddress: address || '0x0000000000000000000000000000000000000001',
          amount: raw,
          slippage,
        })
        setQuote(q)
        if (q.outputAmount && toToken) setToAmount(formatAmount(fromRawAmount(q.outputAmount, toToken.decimals)))
      } catch (e) {
        const msg = (e as Error).message
        setQuoteError(msg)
        setQuote(null)
        setToAmount('')
        toast.error(msg)
      } finally {
        setQuoteLoading(false)
      }
    }, 600)
  }, [fromToken, toToken, fromChain, toChain, address, slippage])

  useEffect(() => {
    if (fromAmount) fetchQuoteDebounced(fromAmount)
  }, [fetchQuoteDebounced, fromAmount])

  const handleAmountChange = (v: string) => {
    const clean = sanitizeAmount(v)
    setFromAmount(clean)
    setQuote(null)
    setToAmount('')
    setQuoteError('')
    setError('')
  }

  const handlePercent = (pct: number) => {
    const bal = parseFloat(fromBalance)
    if (!bal || isNaN(bal)) return
    const amt = (bal * pct / 100).toFixed(6)
    setFromAmount(amt)
  }

  const handleBridge = async () => {
    setError('')
    setTxHash('')
    setSuccess(false)
    if (!isConnected || !address) { setError('Connect wallet first.'); return }
    if (!fromToken || !toToken || !fromChain || !toChain) { setError('Select tokens and chains.'); return }
    if (fromChain.id === toChain.id) { setError('From and To chains must be different.'); return }
    if (!quote || !quote.calldata) { setError('Get a quote first.'); return }

    const bal = parseFloat(fromBalance)
    const amt = parseFloat(fromAmount)
    if (amt > bal) { setError('Insufficient balance.'); return }

    setBridging(true)
    try {
      await ensureCorrectNetwork(fromChain.id, fromChain)
      const calldata = quote.calldata

      const hash = await sendTransactionAsync({
        to: calldata.to as `0x${string}`,
        data: calldata.data as `0x${string}`,
        value: calldata.value ? BigInt(calldata.value) : BigInt(0),
      })

      const entry = addHistoryEntry({
        type: 'bridge',
        fromSymbol: fromToken.symbol,
        toSymbol: toToken.symbol,
        fromAmount,
        toAmount,
        chainId: fromChain.id,
        chainName: fromChain.name,
        txHash: hash,
        status: 'pending',
        timestamp: Date.now(),
        fromChainId: fromChain.id,
        fromChainName: fromChain.name,
        toChainId: toChain.id,
        toChainName: toChain.name,
      })

      setTxHash(hash)
      setSuccess(true)
      toast.success('Bridge initiated successfully!')

      if (publicClient) {
        publicClient.waitForTransactionReceipt({ hash: hash as `0x${string}` }).then(() => {
          updateHistoryEntry(entry.id, { status: 'confirmed' })
        }).catch(() => {})
      }
    } catch (e) {
      const msg = (e as Error).message || 'Transaction failed.'
      const shortMsg = msg.length > 120 ? msg.slice(0, 120) + '...' : msg
      setError(shortMsg)
      toast.error(shortMsg)
    } finally {
      setBridging(false)
    }
  }

  const estimatedMins = quote?.estimatedTime ? Math.ceil(quote.estimatedTime / 60) : null
  const priceImpact = quote?.priceImpact ? parseFloat(String(quote.priceImpact)) : 0
  const impactColor = priceImpact < 1 ? '#2ecc71' : priceImpact < 3 ? '#f39c12' : '#e74c3c'

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[480px] space-y-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Bridge</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Bridge tokens across chains</p>
        </div>

        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Bridge</span>
          </div>

          <div className="p-5 space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <div className="text-sm mb-1" style={{ color: 'var(--muted-foreground)' }}>From chain</div>
                <ChainSelector chains={chains} selected={fromChain} onSelect={c => { setFromChain(c); setFromTokens(getTokensByChain(c.id)); setFromToken(undefined); setQuote(null) }} />
              </div>
              <div className="flex items-center justify-center pt-5">
                <SwapArrowIcon size={16} active />
              </div>
              <div className="flex-1">
                <div className="text-sm mb-1" style={{ color: 'var(--muted-foreground)' }}>To chain</div>
                <ChainSelector chains={chains} selected={toChain} onSelect={c => { setToChain(c); setToTokens(getTokensByChain(c.id)); setToToken(undefined); setQuote(null) }} />
              </div>
            </div>

            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>You send</span>
                <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Balance: {parseFloat(fromBalance).toFixed(6)} {fromToken?.symbol || ''}</span>
              </div>
              {parseFloat(fromBalance) > 0 && (
                <div className="flex gap-1">
                  {[25, 50, 75, 100].map(pct => (
                    <button key={pct} onClick={() => handlePercent(pct)}
                      className="px-2 py-0.5 rounded text-[10px] font-medium transition-all hover:opacity-80"
                      style={{ background: 'rgba(127,119,221,0.15)', color: '#7f77dd' }}>
                      {pct === 100 ? 'MAX' : `${pct}%`}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2">
                <input type="text" inputMode="decimal" value={fromAmount} onChange={e => handleAmountChange(e.target.value)}
                  placeholder="0.00" className="flex-1 text-2xl font-medium bg-transparent outline-none min-w-0"
                  style={{ color: 'var(--foreground)', fontSize: 'max(16px, 1.5rem)' }} />
                <TokenSelector tokens={fromTokens} selected={fromToken} onSelect={t => { setFromToken(t); setQuote(null); setQuoteError('') }} />
              </div>
            </div>

            {estimatedMins && (
              <div className="flex justify-center">
                <span className="px-3 py-1 rounded-full text-sm" style={{ background: 'rgba(127,119,221,0.15)', color: '#7f77dd' }}>
                  Est. {estimatedMins} min
                </span>
              </div>
            )}

            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>You receive</span>
              <div className="flex items-center gap-2">
                <div className="flex-1 text-2xl font-medium" style={{ color: quoteLoading ? 'var(--muted-foreground)' : 'var(--foreground)', fontSize: 'max(16px, 1.5rem)' }}>
                  {quoteLoading ? '...' : toAmount || '0.00'}
                </div>
                <TokenSelector tokens={toTokens} selected={toToken} onSelect={t => { setToToken(t); setQuote(null); setQuoteError('') }} />
              </div>
            </div>

            {quote && !quoteLoading && (
              <div className="rounded-xl p-4 space-y-2 text-sm" style={{ background: 'rgba(127,119,221,0.07)', border: '1px solid rgba(127,119,221,0.2)' }}>
                {quote.adapter && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Route via</span>
                    <span style={{ color: 'var(--foreground)' }}>{quote.adapter}</span>
                  </div>
                )}
                {getTotalFeeUsd(quote) !== undefined && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Total fee</span>
                    <span style={{ color: 'var(--foreground)' }}>${formatUSD(getTotalFeeUsd(quote)!)}</span>
                  </div>
                )}
                {getGasFeeUsd(quote) !== undefined && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Gas fee</span>
                    <span style={{ color: 'var(--foreground)' }}>${formatUSD(getGasFeeUsd(quote)!)}</span>
                  </div>
                )}
                {quote.priceImpact !== undefined && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Price impact</span>
                    <span style={{ color: impactColor }}>{priceImpact.toFixed(2)}%</span>
                  </div>
                )}
              </div>
            )}

            {(quoteError || error) && (
              <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.3)', color: '#e74c3c' }}>
                {quoteError || error}
              </div>
            )}

            {success && txHash && (
              <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(46,204,113,0.1)', border: '1px solid rgba(46,204,113,0.3)', color: '#2ecc71' }}>
                Bridge initiated!{' '}
                <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="underline">View on explorer</a>
              </div>
            )}

            <button onClick={handleBridge}
              disabled={bridging || !isConnected || !fromToken || !toToken || !fromAmount || quoteLoading}
              className="w-full rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-50 hover:opacity-90"
              style={{ height: '52px', background: '#7f77dd' }}>
              {bridging ? 'Bridging...' : !isConnected ? 'Connect Wallet' : !fromToken || !toToken ? 'Select Tokens' : !fromAmount ? 'Enter Amount' : quoteLoading ? 'Getting Quote...' : 'Bridge'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
