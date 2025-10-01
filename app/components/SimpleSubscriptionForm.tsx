'use client'

import { useState } from 'react'
import { createSubscription, createWalletClientFromWindow } from '../lib/contract'

interface SimpleSubscriptionFormProps {
  userAddress: string
  onSuccess?: () => void
}

export function SimpleSubscriptionForm({ userAddress, onSuccess }: SimpleSubscriptionFormProps) {
  const [serviceName, setServiceName] = useState('')
  const [amount, setAmount] = useState('0.001')
  const [interval, setInterval] = useState('30')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) throw new Error('Wallet not connected')

      const txHash = await createSubscription(
        walletClient,
        userAddress,
        amount,
        parseInt(interval)
      )

      alert(`Success! Transaction: ${txHash.slice(0, 10)}...`)
      
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1000)
      }
      
    } catch (error: any) {
      console.error('Error:', error)
      alert(`Error: ${error.message || 'Failed to create subscription'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm text-gray-500 mb-3 tracking-wide">Amount (MON)</label>
          <input
            type="number"
            step="0.001"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-black border-2 border-gray-800 rounded-xl px-6 py-4 text-white text-lg focus:border-white focus:outline-none transition-colors"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm text-gray-500 mb-3 tracking-wide">Interval</label>
          <select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            className="w-full bg-black border-2 border-gray-800 rounded-xl px-6 py-4 text-white text-lg focus:border-white focus:outline-none transition-colors"
          >
            <option value="1">Daily</option>
            <option value="7">Weekly</option>
            <option value="30">Monthly</option>
            <option value="90">Quarterly</option>
          </select>
        </div>
      </div>

      <div className="bg-[#050505] border border-gray-900 rounded-xl p-6 space-y-3 text-base">
        <div className="flex justify-between items-center">
          <span className="text-gray-600 tracking-wide">First payment</span>
          <span className="text-white font-medium">Immediate</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600 tracking-wide">Amount</span>
          <span className="text-white font-medium">{amount} MON</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600 tracking-wide">Frequency</span>
          <span className="text-white font-medium">
            {interval === '1' ? 'Daily' : interval === '7' ? 'Weekly' : interval === '30' ? 'Monthly' : 'Quarterly'}
          </span>
        </div>
      </div>
      
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-white text-black font-bold py-5 px-8 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg tracking-wide shadow-lg"
      >
        {loading ? 'Creating...' : 'Create Subscription'}
      </button>
    </form>
  )
}