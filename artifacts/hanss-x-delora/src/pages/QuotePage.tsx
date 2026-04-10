import { useEffect, useRef, useState, useCallback } from 'react'
import { useAccount, useChainId } from 'wagmi'
import { fetchChains, fetchTokens, getTokensByChain, fetchQuote, getGasFeeUsd, getTotalFeeUsd, type DeloraChain, type DeloraToken } from '../services/delora'
import { toRawAmount, fromRawAmount, sanitizeAmount, formatAmount, formatUSD } from '../utils/amounts'
import { TokenSelector } from '../components/TokenSelector'
import { ChainSelector } from '../components/ChainSelector'
import { SwapArrowIcon } from '../components/Icons'
import { animateEnter, animateQuoteIn } from '../utils/animate'

export function QuotePage() {
  const { address } = useAccount()
  const chainId = useChainId()
  const containerRef = useRef<HTMLDivElement>(null)
  const quoteRef = useRef<HTMLDivElement>(null)

  const [chains, setChains] = useState<DeloraChain[]>([])
  const [fromChain, setFromChain] = useState<DeloraChain | undefined>()
  const [toChain, setToChain] = useState<DeloraChain | undefined>()
  const [fromTokens, setFromTokens] = useState<DeloraToken[]>([])
  const [toTokens, setToTokens] = useState<DeloraToken[]>([])
  const [fromToken, setFromToken] = useState<DeloraToken | undefined>()
  const [toToken, setToToken] = useState<DeloraToken | undefined>()
  const [amount, setAmount] = useState('')
  const [quote, setQuote] = useState<any>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [quoteError, setQuoteError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    animateEnter(containerRef.current)
    loadData()
  }, [])

  const loadData = async () => {
    await Promise.all([fetchChains(), fetchTokens()])
    const c = await fetchChains()
    setChains(c)
    if (c.length >= 1) {
      const fc = c.find(ch => ch.id === chainId) || c[0]
      setFromChain(fc)
      setToChain(fc)
      setFromTokens(getTokensByChain(fc.id))
      setToTokens(getTokensByChain(fc.id))
    }
  }

  const fetchQuoteNow = useCallback((amt: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!amt || !fromToken || !toToken || !fromChain || !toChain) return
    const raw = toRawAmount(amt, fromToken.decimals)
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
          slippage: 0.01,
        })
        setQuote(q)
        animateQuoteIn(quoteRef.current)
      } catch (e) {
        setQuoteError((e as Error).message)
        setQuote(null)
      } finally {
        setQuoteLoading(false)
      }
    }, 600)
  }, [fromToken, toToken, fromChain, toChain, address])

  const handleAmountChange = (v: string) => {
    const clean = sanitizeAmount(v)
    setAmount(clean)
    setQuote(null)
    setQuoteError('')
    fetchQuoteNow(clean)
  }

  const priceImpact = quote?.priceImpact ? parseFloat(String(quote.priceImpact)) : 0
  const impactColor = priceImpact < 1 ? '#2ecc71' : priceImpact < 3 ? '#f39c12' : '#e74c3c'
  const isCrossChain = fromChain && toChain && fromChain.id !== toChain.id

  return (
    <div ref={containerRef} className="flex flex-col items-center">
      <div className="animate-card w-full max-w-[480px] space-y-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Quote Checker</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Check route and pricing without connecting a wallet</p>
        </div>

        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Quote</span>
          </div>

          <div className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>From chain</div>
                <ChainSelector chains={chains} selected={fromChain} onSelect={c => { setFromChain(c); setFromTokens(getTokensByChain(c.id)); setFromToken(undefined); setQuote(null) }} />
              </div>
              <div className="flex items-center justify-center pt-5">
                <SwapArrowIcon size={14} active />
              </div>
              <div className="flex-1">
                <div className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>To chain</div>
                <ChainSelector chains={chains} selected={toChain} onSelect={c => { setToChain(c); setToTokens(getTokensByChain(c.id)); setToToken(undefined); setQuote(null) }} />
              </div>
            </div>

            <div className="text-xs text-center py-1" style={{ color: '#7f77dd' }}>
              {isCrossChain ? 'Cross-chain bridge quote' : 'Same-chain swap quote'}
            </div>

            <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>You send</span>
              <div className="flex items-center gap-2">
                <input type="text" inputMode="decimal" value={amount} onChange={e => handleAmountChange(e.target.value)}
                  placeholder="0.00" className="flex-1 text-2xl font-medium bg-transparent outline-none min-w-0"
                  style={{ color: 'var(--foreground)', fontSize: 'max(16px, 1.5rem)' }} />
                <TokenSelector tokens={fromTokens} selected={fromToken} onSelect={t => { setFromToken(t); setQuote(null); setQuoteError('') }} />
              </div>
            </div>

            <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>You receive</span>
              <div className="flex items-center gap-2">
                <div className="flex-1 text-2xl font-medium" style={{ color: quoteLoading ? 'var(--muted-foreground)' : '#2ecc71', fontSize: 'max(16px, 1.5rem)' }}>
                  {quoteLoading ? '...' : (quote?.outputAmount && toToken) ? formatAmount(fromRawAmount(quote.outputAmount, toToken.decimals)) : '0.00'}
                </div>
                <TokenSelector tokens={toTokens} selected={toToken} onSelect={t => { setToToken(t); setQuote(null); setQuoteError('') }} />
              </div>
            </div>

            {quote && !quoteLoading && (
              <div ref={quoteRef} className="rounded-xl p-4 space-y-3 text-sm" style={{ background: 'rgba(127,119,221,0.07)', border: '1px solid rgba(127,119,221,0.2)' }}>
                <div className="font-medium text-xs uppercase tracking-wider" style={{ color: '#7f77dd' }}>Quote Breakdown</div>
                {quote.adapter && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Route via</span>
                    <span style={{ color: 'var(--foreground)' }}>{quote.adapter}</span>
                  </div>
                )}
                {quote.inputAmount && fromToken && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>You send</span>
                    <span style={{ color: 'var(--foreground)' }}>{formatAmount(fromRawAmount(quote.inputAmount, fromToken.decimals))} {fromToken.symbol}</span>
                  </div>
                )}
                {quote.outputAmount && toToken && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>You receive</span>
                    <span style={{ color: '#2ecc71' }}>{formatAmount(fromRawAmount(quote.outputAmount, toToken.decimals))} {toToken.symbol}</span>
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
                {quote.estimatedTime && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--muted-foreground)' }}>Est. time</span>
                    <span style={{ color: 'var(--foreground)' }}>{Math.ceil(quote.estimatedTime / 60)} min</span>
                  </div>
                )}
              </div>
            )}

            {quoteError && (
              <div className="px-4 py-3 rounded-xl text-sm" style={{ background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.3)', color: '#e74c3c' }}>
                {quoteError}
              </div>
            )}

            <button onClick={() => fetchQuoteNow(amount)}
              disabled={quoteLoading || !fromToken || !toToken || !amount}
              className="w-full rounded-xl font-semibold text-sm transition-all disabled:opacity-50 hover:opacity-90"
              style={{ height: '52px', background: 'rgba(127,119,221,0.2)', color: '#7f77dd', border: '1px solid rgba(127,119,221,0.3)' }}>
              {quoteLoading ? 'Getting Quote...' : 'Get Quote'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
