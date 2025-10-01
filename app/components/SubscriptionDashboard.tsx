'use client'

import { useState, useEffect } from 'react'
import { 
  getSubscription, 
  isPaymentDue, 
  cancelSubscription, 
  processPayment,
  createWalletClientFromWindow,
  formatInterval,
  getNextPaymentDate,
  isPaymentOverdue
} from '../lib/contract'

interface SubscriptionDashboardProps {
  userAddress: string
}

interface SubscriptionData {
  amount: string
  interval: number
  lastPayment: number
  active: boolean
}

export function SubscriptionDashboard({ userAddress }: SubscriptionDashboardProps) {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null)
  const [paymentDue, setPaymentDue] = useState(false)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState('')
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    loadSubscription()
  }, [userAddress, refreshCount])

  const loadSubscription = async () => {
    setLoading(true)
    try {
      const subData = await getSubscription(userAddress)
      setSubscription(subData)
      
      if (subData && subData.active) {
        const isDue = await isPaymentDue(userAddress)
        setPaymentDue(isDue)
      } else {
        setPaymentDue(false)
      }
    } catch (error) {
      console.error('Error loading subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return

    setActionLoading('cancel')
    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) throw new Error('Wallet not connected')

      const txHash = await cancelSubscription(walletClient, userAddress)
      console.log('Cancel transaction:', txHash)
      
      setTimeout(() => {
        setRefreshCount(prev => prev + 1)
      }, 2000)
      
      alert(`Subscription cancelled! TX: ${txHash.slice(0, 10)}...`)
    } catch (error: any) {
      console.error('Error cancelling subscription:', error)
      alert(`Error: ${error.message || 'Failed to cancel subscription'}`)
    } finally {
      setActionLoading('')
    }
  }

  const handleProcessPayment = async () => {
    if (!subscription) return

    setActionLoading('payment')
    try {
      const walletClient = createWalletClientFromWindow()
      if (!walletClient) throw new Error('Wallet not connected')

      const txHash = await processPayment(
        walletClient, 
        userAddress, 
        userAddress, 
        subscription.amount
      )
      console.log('Payment transaction:', txHash)
      
      setTimeout(() => {
        setRefreshCount(prev => prev + 1)
      }, 2000)
      
      alert(`Payment processed! TX: ${txHash.slice(0, 10)}...`)
    } catch (error: any) {
      console.error('Error processing payment:', error)
      alert(`Error: ${error.message || 'Failed to process payment'}`)
    } finally {
      setActionLoading('')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
        <span className="ml-3 text-purple-300">Loading subscription...</span>
      </div>
    )
  }

  if (!subscription || !subscription.active) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-xl font-semibold text-white mb-2">No Active Subscription</h3>
        <p className="text-purple-300 mb-6">Create your first subscription to get started</p>
        <button
          onClick={() => setRefreshCount(prev => prev + 1)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          🔄 Refresh
        </button>
      </div>
    )
  }

  const nextPaymentDate = getNextPaymentDate(subscription.lastPayment, subscription.interval)
  const overdue = isPaymentOverdue(subscription.lastPayment, subscription.interval)

  return (
    <div className="space-y-6">
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            📋 Your Subscription
          </h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            subscription.active 
              ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
              : 'bg-red-500/20 text-red-300 border border-red-500/30'
          }`}>
            {subscription.active ? '✅ Active' : '❌ Inactive'}
          </span>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-3">
            <div>
              <p className="text-purple-300">Amount per payment</p>
              <p className="text-white font-semibold text-lg">{subscription.amount} MON</p>
            </div>
            <div>
              <p className="text-purple-300">Billing frequency</p>
              <p className="text-white font-medium">{formatInterval(subscription.interval)}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-purple-300">Last payment</p>
              <p className="text-white font-medium">
                {new Date(subscription.lastPayment * 1000).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-purple-300">Next payment due</p>
              <p className={`font-medium ${overdue ? 'text-red-300' : 'text-white'}`}>
                {nextPaymentDate.toLocaleDateString()}
                {overdue && ' (Overdue!)'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {paymentDue && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl">⏰</span>
            <div>
              <h4 className="text-yellow-300 font-semibold">Payment Due</h4>
              <p className="text-yellow-200 text-sm">Your subscription payment is ready to be processed</p>
            </div>
          </div>
          <button
            onClick={handleProcessPayment}
            disabled={actionLoading === 'payment'}
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {actionLoading === 'payment' ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Processing...
              </div>
            ) : (
              `💳 Pay ${subscription.amount} MON`
            )}
          </button>
        </div>
      )}

      <div className="space-y-3">
        <button
          onClick={handleCancelSubscription}
          disabled={actionLoading === 'cancel'}
          className="w-full bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 px-6 py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {actionLoading === 'cancel' ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-red-300/30 border-t-red-300 rounded-full animate-spin"></div>
              Cancelling...
            </div>
          ) : (
            '❌ Cancel Subscription'
          )}
        </button>

        <button
          onClick={() => setRefreshCount(prev => prev + 1)}
          className="w-full bg-white/5 hover:bg-white/10 text-purple-300 border border-white/20 px-6 py-3 rounded-lg font-medium transition-all"
        >
          🔄 Refresh Status
        </button>
      </div>

      <div className="bg-blue-500/10 rounded-xl p-4 border border-blue-500/20">
        <h4 className="text-blue-300 font-medium mb-2">💡 Coming Soon</h4>
        <ul className="text-sm text-blue-200 space-y-1">
          <li>• Automated payments via MetaMask Smart Account delegations</li>
          <li>• Email notifications when payments are due</li>
          <li>• Multiple subscription management</li>
          <li>• Spending analytics and history</li>
        </ul>
      </div>

      <details className="bg-white/5 rounded-xl border border-white/10">
        <summary className="p-4 cursor-pointer text-purple-300 hover:text-white transition-colors">
          🔧 Technical Details
        </summary>
        <div className="px-4 pb-4 text-sm text-purple-200 space-y-2">
          <p><strong>Contract:</strong> <code className="bg-white/10 px-2 py-1 rounded">SimpleSubscription</code></p>
          <p><strong>Network:</strong> Monad Testnet (Chain ID: 41454)</p>
          <p><strong>Last Payment Block:</strong> {subscription.lastPayment}</p>
          <p><strong>Interval (seconds):</strong> {subscription.interval}</p>
          <p><strong>Payment Due Check:</strong> {paymentDue ? 'Yes' : 'No'}</p>
        </div>
      </details>
    </div>
  )
}