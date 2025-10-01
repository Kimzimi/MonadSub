'use client'

import { CONTRACT_ADDRESS } from '../lib/contract'

export function ContractInfo() {
  const copyAddress = () => {
    navigator.clipboard.writeText(CONTRACT_ADDRESS)
    alert('Contract address copied!')
  }

  return (
    <div className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-white/10">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">📜 Smart Contract</h3>
          <p className="text-purple-300 text-sm">Deployed on Monad Testnet</p>
        </div>
        <div className="text-right">
          <button
            onClick={copyAddress}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-sm transition-colors font-mono"
          >
            {CONTRACT_ADDRESS.slice(0, 6)}...{CONTRACT_ADDRESS.slice(-4)} 📋
          </button>
          <div className="mt-1">
            <a
              href={`https://testnet.monadexplorer.com/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 text-sm transition-colors"
            >
              View on Explorer →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}