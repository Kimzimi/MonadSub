'use client'

import { useState, useEffect } from 'react'
import { SimpleConnectButton } from './components/SimpleConnectButton'
import { SimpleSubscriptionForm } from './components/SimpleSubscriptionForm'
import { SimpleSubscriptionView } from './components/SimpleSubscriptionView'
import { SubscriptionHistory } from './components/SubscriptionHistory'

type Step = 'connect' | 'create' | 'manage'

export default function Home() {
  const [account, setAccount] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [currentStep, setCurrentStep] = useState<Step>('connect')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          setAccount(accounts[0])
          setIsConnected(true)
          setCurrentStep('create')
        }
      } catch (error) {
        console.error('Error checking connection:', error)
      }
    }
  }

  const handleConnect = (address: string) => {
    setAccount(address)
    setIsConnected(true)
    setCurrentStep('create')
  }

  const handleDisconnect = () => {
    setAccount(null)
    setIsConnected(false)
    setCurrentStep('connect')
  }

  const handleSubscriptionCreated = () => {
    setCurrentStep('manage')
  }

  if (!mounted) return null

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-8">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-3 tracking-tight">MonadSub</h1>
          <p className="text-gray-500 text-base tracking-wide">Simple crypto subscriptions on Monad Testnet</p>
          {currentStep !== 'connect' && (
            <button
              onClick={() => setCurrentStep('connect')}
              className="mt-6 text-sm text-gray-600 hover:text-gray-400 transition-colors"
            >
              Reset
            </button>
          )}
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-3 mb-16">
          <div className={`flex items-center gap-3 ${
            currentStep === 'connect' ? 'text-white' : 
            isConnected ? 'text-green-500' : 'text-gray-700'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
              isConnected ? 'bg-green-500 border-green-500 text-black' : 
              currentStep === 'connect' ? 'bg-white border-white text-black' : 'bg-transparent border-gray-700'
            }`}>
              {isConnected ? '✓' : '1'}
            </div>
            <span className="text-base font-medium">Connect</span>
          </div>

          <div className={`w-12 h-px ${isConnected ? 'bg-green-500' : 'bg-gray-800'}`}></div>

          <div className={`flex items-center gap-3 ${
            currentStep === 'create' && isConnected ? 'text-white' : 
            currentStep === 'manage' ? 'text-green-500' : 'text-gray-700'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
              currentStep === 'manage' ? 'bg-green-500 border-green-500 text-black' :
              currentStep === 'create' && isConnected ? 'bg-white border-white text-black' : 'bg-transparent border-gray-700'
            }`}>
              {currentStep === 'manage' ? '✓' : '2'}
            </div>
            <span className="text-base font-medium">Subscribe</span>
          </div>

          <div className={`w-12 h-px ${currentStep === 'manage' ? 'bg-green-500' : 'bg-gray-800'}`}></div>

          <div className={`flex items-center gap-3 ${
            currentStep === 'manage' ? 'text-white' : 'text-gray-700'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
              currentStep === 'manage' ? 'bg-white border-white text-black' : 'bg-transparent border-gray-700'
            }`}>
              3
            </div>
            <span className="text-base font-medium">Manage</span>
          </div>
        </div>

        {/* Content Card */}
        <div className="bg-[#0a0a0a] border border-gray-900 rounded-3xl p-12 shadow-2xl">
          {/* Step 1: Connect */}
          {currentStep === 'connect' && (
            <div>
              <h2 className="text-3xl font-bold mb-3 tracking-tight">Connect Wallet</h2>
              <p className="text-gray-500 text-lg mb-10 leading-relaxed">Connect to Monad Testnet to get started</p>
              <SimpleConnectButton
                onConnect={handleConnect}
                onDisconnect={handleDisconnect}
                account={account}
                isConnected={isConnected}
              />
              <div className="mt-8 pt-8 border-t border-gray-900 text-sm text-gray-600 space-y-1">
                <p className="tracking-wide">Chain ID: <span className="text-gray-500 font-mono">10143</span></p>
                <p className="tracking-wide">RPC: <span className="text-gray-500 font-mono text-xs">testnet-rpc.monad.xyz</span></p>
              </div>
            </div>
          )}

          {/* Step 2: Create Subscription */}
          {currentStep === 'create' && isConnected && account && (
            <div>
              <h2 className="text-3xl font-bold mb-3 tracking-tight">Create Subscription</h2>
              <p className="text-gray-500 text-lg mb-10 leading-relaxed">Set up your recurring payment</p>
              <SimpleSubscriptionForm 
                userAddress={account}
                onSuccess={handleSubscriptionCreated}
              />
            </div>
          )}

          {/* Step 3: Manage Subscription */}
          {currentStep === 'manage' && isConnected && account && (
            <div>
              <h2 className="text-3xl font-bold mb-3 tracking-tight">Your Subscription</h2>
              <p className="text-gray-500 text-lg mb-10 leading-relaxed">View and manage your active subscription</p>
              <SimpleSubscriptionView userAddress={account} />
              <button
                onClick={() => setCurrentStep('create')}
                className="mt-8 text-sm text-gray-600 hover:text-gray-400 transition-colors"
              >
                ← Back to create
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-10 text-center text-xs text-gray-700 tracking-wider">
          <p className="font-mono">0x941d78e9f33acba5ee701e2c6ac92b9c7e8fdc73</p>
        </div>
      </div>
    </main>
  )
}