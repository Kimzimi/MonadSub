'use client'

import { useState, useEffect } from 'react'
import { getSubscription, cancelSubscription, createWalletClientFromWindow } from '../lib/contract'

interface SubscriptionHistoryProps {
  userAddress: string
}

interface SubscriptionItem {
  id: string
  serviceName: string
  amount: string
  interval: number
  lastPayment: number
  active: boolean
}

export function SubscriptionHistory({ userAddress }: SubscriptionHistoryProps) {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([])
  const [loading, setLoading] = useState(true)
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  useEffect(() => {
    loadSubscriptions()
  }, [userAddress])

  const loadSubscriptions = async () => {
    setLoading(true)
    try {
      // For now, just load the user's current subscription
      // In a real app, you'd query events or store multiple subscriptions
      const sub = await getSubscription(userAddress)
      
      if (sub && sub.active) {
        setSubscriptions([{
          id: '1',
          serviceName: 'Current Subscription',
          amount: sub.amount,
          interval: sub.interval,
          lastPayment: sub.lastPayment,
          active: sub.active
        }])
      } else {
        setSubscriptions([])
      }
    } catch (error) {
      console.error('Error loading subscriptions:', error)
      setSubscriptions([])
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this subscription?')) return

    setCancellingId(id)
    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) throw new Error('Wallet not connected')

      const txHash = await cancelSubscription(walletClient, userAddress)
      alert(`Cancelled! TX: ${txHash.slice(0, 10)}...`)
      
      setTimeout(loadSubscriptions, 2000)
    } catch (error: any) {
      alert(`Error: ${error.message}`)
    } finally {
      setCancellingId(null)
    }
  }

  const formatInterval = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    if (days === 1) return 'Daily'
    if (days === 7) return 'Weekly'
    if (days === 30) return 'Monthly'
    if (days === 90) return 'Quarterly'
    return `${days} days`
  }

  if (loading) {
    return (
      <div className="text-center py-8 text-gray-600">
        <div className="w-6 h-6 border-2 border-gray-800 border-t-white rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-sm tracking-wide">Loading...</p>
      </div>
    )
  }

  if (subscriptions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-gray-600 tracking-wide">No subscriptions yet</p>
        <p className="text-gray-700 text-sm mt-2">Create your first subscription to get started</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {subscriptions.map((sub) => (
        <div 
          key={sub.id}
          className="bg-[#050505] border border-gray-900 rounded-xl p-6 hover:border-gray-800 transition-colors"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white mb-1 tracking-tight">{sub.serviceName}</h3>
              <p className="text-sm text-gray-600 tracking-wide">
                {sub.amount} MON • {formatInterval(sub.interval)}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              sub.active 
                ? 'bg-green-500/10 text-green-500 border border-green-500/30' 
                : 'bg-red-500/10 text-red-500 border border-red-500/30'
            }`}>
              {sub.active ? 'Active' : 'Cancelled'}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">
              Last payment: <span className="text-gray-500">{new Date(sub.lastPayment * 1000).toLocaleDateString()}</span>
            </div>
            
            {sub.active && (
              <button
                onClick={() => handleCancel(sub.id)}
                disabled={cancellingId === sub.id}
                className="text-red-500 hover:text-red-400 transition-colors disabled:opacity-50 font-medium"
              >
                {cancellingId === sub.id ? 'Cancelling...' : 'Cancel'}
              </button>
            )}
          </div>
        </div>
      ))}

      <button
        onClick={loadSubscriptions}
        className="w-full text-sm text-gray-600 hover:text-gray-400 transition-colors py-3"
      >
        Refresh
      </button>
    </div>
  )
}