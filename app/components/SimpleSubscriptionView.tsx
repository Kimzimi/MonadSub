'use client'

import { useState, useEffect } from 'react'
import { getSubscription, cancelSubscription, createWalletClientFromWindow } from '../lib/contract'

interface SimpleSubscriptionViewProps {
  userAddress: string
}

export function SimpleSubscriptionView({ userAddress }: SimpleSubscriptionViewProps) {
  const [subscription, setSubscription] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    loadSubscription()
  }, [userAddress])

  const loadSubscription = async () => {
    setLoading(true)
    try {
      const data = await getSubscription(userAddress)
      setSubscription(data)
    } catch (error) {
      console.error('Error loading subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!confirm('Cancel subscription?')) return

    setActionLoading(true)
    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) throw new Error('Wallet not connected')

      const txHash = await cancelSubscription(walletClient, userAddress)
      alert(`Cancelled! TX: ${txHash.slice(0, 10)}...`)
      
      setTimeout(loadSubscription, 2000)
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-400">
        Loading...
      </div>
    )
  }

  if (!subscription || !subscription.active) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400 mb-4">No active subscription</p>
        <button
          onClick={loadSubscription}
          className="text-sm text-white hover:text-gray-300"
        >
          Refresh
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-1">Amount</div>
          <div className="text-2xl font-bold">{subscription.amount} MON</div>
        </div>
        
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-1">Status</div>
          <div className="text-2xl font-bold text-green-400">Active</div>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Last payment</span>
          <span>{new Date(subscription.lastPayment * 1000).toLocaleDateString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Interval</span>
          <span>{Math.floor(subscription.interval / 86400)} days</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleCancel}
          disabled={actionLoading}
          className="flex-1 bg-red-900/20 border border-red-800 text-red-400 py-3 rounded-lg hover:bg-red-900/30 transition-colors disabled:opacity-50"
        >
          {actionLoading ? 'Cancelling...' : 'Cancel Subscription'}
        </button>
        <button
          onClick={loadSubscription}
          className="px-6 bg-gray-800 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors"
        >
          Refresh
        </button>
      </div>
    </div>
  )
}