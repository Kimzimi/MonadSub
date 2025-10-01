'use client'

import { useState } from 'react'

interface ConnectButtonProps {
  onConnect: (address: string) => void
  onDisconnect: () => void
  account: string | null
  isConnected: boolean
}

export function ConnectButton({ onConnect, onDisconnect, account, isConnected }: ConnectButtonProps) {
  const [loading, setLoading] = useState(false)

  const connectWallet = async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask!')
      return
    }

    setLoading(true)
    try {
      // First, try to switch to Monad Testnet
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x279f' }], // 10143 in hex
        })
      } catch (switchError: any) {
        // Chain not added, add it
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x279f',
                chainName: 'Monad Testnet',
                nativeCurrency: {
                  name: 'MON',
                  symbol: 'MON',
                  decimals: 18,
                },
                rpcUrls: ['https://testnet-rpc.monad.xyz/'],
                blockExplorerUrls: ['https://testnet.monadexplorer.com/'],
              },
            ],
          })
        } else {
          throw switchError
        }
      }

      // After switching network, request accounts
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      onConnect(accounts[0])
      alert('✅ Connected to Monad Testnet!')
    } catch (error: any) {
      console.error('Error connecting wallet:', error)
      alert(`Failed to connect: ${error.message || 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  if (isConnected && account) {
    return (
      <div className="text-center space-y-4">
        <div className="bg-green-500/20 text-green-300 px-6 py-3 rounded-xl inline-block">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="font-medium">Connected to Monad Testnet</span>
          </div>
          <div className="text-sm mt-1 font-mono">
            {account.slice(0, 6)}...{account.slice(-4)}
          </div>
        </div>
        <button
          onClick={onDisconnect}
          className="bg-red-500/20 hover:bg-red-500/30 text-red-300 px-6 py-2 rounded-lg transition-all duration-200 border border-red-500/30"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="text-center">
      <button
        onClick={connectWallet}
        disabled={loading}
        className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-105"
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            Connecting...
          </div>
        ) : (
          <div className="flex items-center gap-2">
            🔗 Connect to Monad Testnet
          </div>
        )}
      </button>
      {!loading && (
        <p className="text-purple-300 text-sm mt-3">
          Make sure you have MetaMask installed and some testnet MON
        </p>
      )}
    </div>
  )
}