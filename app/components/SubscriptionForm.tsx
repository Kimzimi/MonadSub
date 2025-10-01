'use client'

import { useState } from 'react'
import { createSubscription, createWalletClientFromWindow } from '../lib/contract'

interface SubscriptionFormProps {
  userAddress: string
}

export function SubscriptionForm({ userAddress }: SubscriptionFormProps) {
  const [amount, setAmount] = useState('')
  const [interval, setInterval] = useState('30')
  const [serviceName, setServiceName] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !interval || !serviceName) return

    setLoading(true)
    setSuccess('')

    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) {
        throw new Error('Wallet not connected')
      }

      console.log('Creating subscription:', {
        amount,
        interval: parseInt(interval),
        serviceName,
        userAddress
      })

      const txHash = await createSubscription(
        walletClient,
        userAddress,
        amount,
        parseInt(interval)
      )

      console.log('Transaction hash:', txHash)
      setSuccess(`Subscription created! TX: ${txHash.slice(0, 10)}...`)
      
      setAmount('')
      setInterval('30')
      setServiceName('')

    } catch (error: any) {
      console.error('Error creating subscription:', error)
      alert(`Error: ${error.message || 'Failed to create subscription'}`)
    } finally {
      setLoading(false)
    }
  }

  const intervalOptions = [
    { value: '1', label: 'Daily (1 day)' },
    { value: '7', label: 'Weekly (7 days)' },
    { value: '30', label: 'Monthly (30 days)' },
    { value: '90', label: 'Quarterly (90 days)' },
    { value: '365', label: 'Yearly (365 days)' },
  ]

  return (
    <div className="space-y-6">
      {success && (
        <div className="bg-green-500/20 text-green-300 p-4 rounded-lg border border-green-500/30">
          <div className="flex items-center gap-2">
            <span>✅</span>
            <span>{success}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-purple-200 text-sm font-medium mb-2">
            Service Name
          </label>
          <input
            type="text"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="w-full bg-white/10 border border-purple-300/30 rounded-lg px-4 py-3 text-white placeholder-purple-300/50 focus:border-purple-400 focus:outline-none transition-colors"
            placeholder="e.g., Netflix Clone, Spotify Clone"
            required
          />
        </div>
        
        <div>
          <label className="block text-purple-200 text-sm font-medium mb-2">
            Amount (MON)
          </label>
          <input
            type="number"
            step="0.001"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-white/10 border border-purple-300/30 rounded-lg px-4 py-3 text-white placeholder-purple-300/50 focus:border-purple-400 focus:outline-none transition-colors"
            placeholder="0.1"
            required
          />
          <p className="text-xs text-purple-300/70 mt-1">
            This amount will be charged every billing cycle
          </p>
        </div>
        
        <div>
          <label className="block text-purple-200 text-sm font-medium mb-2">
            Billing Interval
          </label>
          <select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            className="w-full bg-white/10 border border-purple-300/30 rounded-lg px-4 py-3 text-white focus:border-purple-400 focus:outline-none transition-colors"
          >
            {intervalOptions.map((option) => (
              <option key={option.value} value={option.value} className="bg-gray-800">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white/5 rounded-lg p-4 border border-purple-300/20">
          <h4 className="text-white font-medium mb-2">📋 Summary</h4>
          <div className="space-y-1 text-sm text-purple-200">
            <p>Service: <span className="text-white">{serviceName || 'Not specified'}</span></p>
            <p>Amount: <span className="text-white">{amount || '0'} MON</span></p>
            <p>Frequency: <span className="text-white">
              {intervalOptions.find(opt => opt.value === interval)?.label || 'Monthly'}
            </span></p>
            <p>First payment: <span className="text-white">Immediate</span></p>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading || !amount || !serviceName}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Creating Subscription...
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2">
              ✨ Create Subscription
            </div>
          )}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
        <h4 className="text-blue-300 font-medium mb-2">💡 How it works</h4>
        <ul className="text-sm text-blue-200 space-y-1">
          <li>• Pay the first installment immediately</li>
          <li>• Smart contract tracks your subscription</li>
          <li>• Authorize automated payments (coming soon)</li>
          <li>• Cancel or modify anytime</li>
        </ul>
      </div>
    </div>
  )
}