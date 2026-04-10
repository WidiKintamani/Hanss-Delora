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
import { Skeleton } from '../components/Skeleton'
import { toast } from 'sonner'
import type { DeloraQuote } from '../services/delora'

interface SwapPageProps {
  slippage: number
}

export function SwapPage({ slippage }: SwapPageProps) {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { sendTransactionAsync } = useSendTransaction()
  const publicClient = usePublicClient()
  const { ensureCorrectNetwork } = useNetworkGuard()
  const [chains, setChains] = useState<DeloraChain[]>([])
  const [selectedChain, setSelectedChain] = useState<DeloraChain | undefined>()
  const [tokens, setTokens] = useState<DeloraToken[]>([])
  const [fromToken, setFromToken] = useState<DeloraToken | undefined>()
  const [toToken, setToToken] = useState<DeloraToken | undefined>()
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [fromBalance, setFromBalance] = useState('0')
  const [toBalance, setToBalance] = useState('0')
  const [quote, setQuote] = useState<DeloraQuote | null>(null)
  const [quoteLoading, setQuoteLoading] = useState(false)
  const [quoteError, setQuoteError] = useState('')
  const [swapping, setSwapping] = useState(false)
  const [txHash, setTxHash] = useState('')
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [c] = await Promise.all([fetchChains(), fetchTokens()])
    setChains(c)
    if (c.length > 0) {
      const active = c.find(ch => ch.id === chainId) || c[0]
      setSelectedChain(active)
      setTokens(getTokensByChain(active.id))
    }
  }

  useEffect(() => {
    if (chains.length > 0 && chainId) {
      const active = chains.find(ch => ch.id === chainId)
      if (active && active.id !== selectedChain?.id) {
        setSelectedChain(active)
        setTokens(getTokensByChain(active.id))
        setFromToken(undefined)
        setToToken(undefined)
        setQuote(null)
        setFromAmount('')
      }
    }
  }, [chainId, chains])

  useEffect(() => {
    if (fromToken && selectedChain && address) {
      fetchTokenBalance(address, fromToken, selectedChain).then(b => setFromBalance(b))
    }
  }, [fromToken, selectedChain, address])

  useEffect(() => {
    if (toToken && selectedChain && address) {
      fetchTokenBalance(address, toToken, selectedChain).then(b => setToBalance(b))
    }
  }, [toToken, selectedChain, address])

  const fetchQuoteDebounced = useCallback((amount: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!amount || !fromToken || !toToken || !selectedChain) return
    const raw = toRawAmount(amount, fromToken.decimals)
    if (raw === '0') return

    debounceRef.current = setTimeout(async () => {
      setQuoteLoading(true)
      setQuoteError('')
      try {
        const q = await fetchQuote({
          originChainId: selectedChain.id,
          destinationChainId: selectedChain.id,
          originCurrency: fromToken.address,
          destinationCurrency: toToken.address,
          senderAddress: address || '0x0000000000000000000000000000000000000001',
          receiverAddress: address || '0x0000000000000000000000000000000000000001',
          amount: raw,
          slippage,
        })
        setQuote(q)
        if (q.outputAmount && toToken) {
          setToAmount(formatAmount(fromRawAmount(q.outputAmount, toToken.decimals)))
        }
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
  }, [fromToken, toToken, selectedChain, address, slippage])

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

  const handleFlip = () => {
    const tmp = fromToken
    setFromToken(toToken)
    setToToken(tmp)
    setFromAmount(toAmount)
    setToAmount(fromAmount)
    setQuote(null)
    setQuoteError('')
  }

  const handlePercent = (pct: number) => {
    const bal = parseFloat(fromBalance)
    if (!bal || isNaN(bal)) return
    const amt = (bal * pct / 100).toFixed(6)
    setFromAmount(amt)
  }

  const handleSwap = async () => {
    setError('')
    setTxHash('')
    setSuccess(false)
    if (!isConnected || !address) { setError('Connect wallet first.'); return }
    if (!fromToken || !toToken || !selectedChain) { setError('Select tokens.'); return }
    if (!quote || !quote.calldata) { setError('Get a quote first.'); return }

    const bal = parseFloat(fromBalance)
    const amt = parseFloat(fromAmount)
    if (amt > bal) { setError('Insufficient balance.'); return }

    setSwapping(true)
    try {
      await ensureCorrectNetwork(selectedChain.id, selectedChain)
      const calldata = quote.calldata

      if (fromToken.address !== '0x0000000000000000000000000000000000000000' && calldata.allowanceTarget) {
        try {
          const allowanceAbi = [
            { name: 'allowance', type: 'function', stateMutability: 'view', inputs: [{ name: 'owner', type: 'address' }, { name: 'spender', type: 'address' }], outputs: [{ name: '', type: 'uint256' }] },
          ] as const
          const rawAmt = BigInt(toRawAmount(fromAmount, fromToken.decimals))
          if (publicClient) {
            const current = await publicClient.readContract({
              address: fromToken.address as `0x${string}`,
              abi: allowanceAbi,
              functionName: 'allowance',
              args: [address as `0x${string}`, calldata.allowanceTarget as `0x${string}`]
            })
            if ((current as bigint) < rawAmt) {
              await sendTransactionAsync({
                to: fromToken.address as `0x${string}`,
                data: ('0x095ea7b3' + calldata.allowanceTarget.slice(2).padStart(64, '0') + rawAmt.toString(16).padStart(64, '0')) as `0x${string}`,
              })
            }
          }
        } catch (_) {}
      }

      const hash = await sendTransactionAsync({
        to: calldata.to as `0x${string}`,
        data: calldata.data as `0x${string}`,
        value: calldata.value ? BigInt(calldata.value) : BigInt(0),
      })

      const entry = addHistoryEntry({
        type: 'swap',
        fromSymbol: fromToken.symbol,
        toSymbol: toToken.symbol,
        fromAmount,
        toAmount,
        chainId: selectedChain.id,
        chainName: selectedChain.name,
        txHash: hash,
        status: 'pending',
        timestamp: Date.now(),
      })

      setTxHash(hash)
      setSuccess(true)
      toast.success('Swap initiated successfully!')

      if (publicClient) {
        publicClient.waitForTransactionReceipt({ hash: hash as `0x${string}` }).then(() => {
          updateHistoryEntry(entry.id, { status: 'confirmed' })
          if (fromToken && selectedChain && address) fetchTokenBalance(address, fromToken, selectedChain).then(b => setFromBalance(b))
          if (toToken && selectedChain && address) fetchTokenBalance(address, toToken, selectedChain).then(b => setToBalance(b))
        }).catch(() => {})
      }
    } catch (e) {
      const msg = (e as Error).message || 'Transaction failed.'
      const shortMsg = msg.length > 120 ? msg.slice(0, 120) + '...' : msg
      setError(shortMsg)
      toast.error(shortMsg)
    } finally {
      setSwapping(false)
    }
  }

  const priceImpact = quote?.priceImpact ? parseFloat(String(quote.priceImpact)) : 0
  const impactColor = priceImpact < 1 ? '#2ecc71' : priceImpact < 3 ? '#f39c12' : '#e74c3c'

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[480px] space-y-4">
        <div>
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>Swap</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Swap tokens on the same chain</p>
        </div>

        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="font-semibold text-sm" style={{ color: 'var(--foreground)' }}>Swap</span>
            <div className="flex items-center gap-2">
              <ChainSelector chains={chains} selected={selectedChain} onSelect={c => {
                setSelectedChain(c)
                setTokens(getTokensByChain(c.id))
                setFromToken(undefined)
                setToToken(undefined)
                setQuote(null)
              }} compact />
              <GearIcon size={16} />
            </div>
          </div>

          <div className="p-5 space-y-2">
            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>You pay</span>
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
                <TokenSelector tokens={tokens} selected={fromToken} onSelect={t => { setFromToken(t); setQuote(null); setQuoteError('') }} />
              </div>
            </div>

            <div className="flex justify-center -my-1 relative z-10">
              <button onClick={handleFlip}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-105"
                style={{ background: 'var(--card)', border: '2px solid var(--border)' }}>
                <SwapArrowIcon size={16} active />
              </button>
            </div>

            <div className="rounded-xl p-4 space-y-3" style={{ background: 'var(--input-bg)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>You receive</span>
                <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Balance: {parseFloat(toBalance).toFixed(6)} {toToken?.symbol || ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 text-2xl font-medium min-w-[50%]" style={{ color: quoteLoading ? 'var(--muted-foreground)' : 'var(--foreground)', fontSize: 'max(16px, 1.5rem)' }}>
                  {quoteLoading ? <Skeleton className="h-8 w-full" /> : toAmount || '0.00'}
                </div>
                <TokenSelector tokens={tokens} selected={toToken} onSelect={t => { setToToken(t); setQuote(null); setQuoteError('') }} />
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
                Transaction submitted!{' '}
                <a href={`https://etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="underline">View on explorer</a>
              </div>
            )}

            <button onClick={handleSwap}
              disabled={swapping || !isConnected || !fromToken || !toToken || !fromAmount || quoteLoading}
              className="w-full rounded-xl font-semibold text-sm text-white transition-all disabled:opacity-50 hover:opacity-90"
              style={{ height: '52px', background: '#7f77dd' }}>
              {swapping ? 'Swapping...' : !isConnected ? 'Connect Wallet' : !fromToken || !toToken ? 'Select Tokens' : !fromAmount ? 'Enter Amount' : quoteLoading ? 'Getting Quote...' : 'Swap'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
