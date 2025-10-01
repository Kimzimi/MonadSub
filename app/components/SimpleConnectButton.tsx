'use client'

import { useState } from 'react'

interface SimpleConnectButtonProps {
  onConnect: (address: string) => void
  onDisconnect: () => void
  account: string | null
  isConnected: boolean
}

export function SimpleConnectButton({ onConnect, onDisconnect, account, isConnected }: SimpleConnectButtonProps) {
  const [loading, setLoading] = useState(false)

  const connectWallet = async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      alert('Please install MetaMask!')
      return
    }

    setLoading(true)
    try {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x279f' }],
        })
      } catch (switchError: any) {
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

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      })

      onConnect(accounts[0])
    } catch (error: any) {
      console.error('Error connecting wallet:', error)
      alert(`Failed to connect: ${error.message || 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  if (isConnected && account) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-green-900/20 border border-green-800 rounded-lg p-4">
          <div>
            <div className="text-sm text-gray-400">Connected</div>
            <div className="font-mono text-green-400">
              {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          </div>
          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
        </div>
        <button
          onClick={onDisconnect}
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Disconnect
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={connectWallet}
      disabled={loading}
      className="w-full bg-white text-black font-semibold py-4 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? 'Connecting...' : 'Connect Wallet'}
    </button>
  )
}