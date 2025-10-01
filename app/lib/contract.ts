// lib/contract.ts
import { createPublicClient, http, parseEther, formatEther } from 'viem'
import { createWalletClient, custom } from 'viem'

// Contract details
export const CONTRACT_ADDRESS = '0x941d78e9f33acba5ee701e2c6ac92b9c7e8fdc73' as const
export const CONTRACT_ABI = [
  {
    "inputs": [{"internalType": "address", "name": "_payer", "type": "address"}],
    "name": "authorizePayer",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "cancelSubscription",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "_amount", "type": "uint256"},
      {"internalType": "uint256", "name": "_interval", "type": "uint256"}
    ],
    "name": "createSubscription",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "subscriber", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256"}
    ],
    "name": "PaymentProcessed",
    "type": "event"
  },
  {
    "inputs": [{"internalType": "address", "name": "_subscriber", "type": "address"}],
    "name": "processPayment",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_payer", "type": "address"}],
    "name": "revokePayer",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [{"indexed": true, "internalType": "address", "name": "subscriber", "type": "address"}],
    "name": "SubscriptionCancelled",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "subscriber", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "interval", "type": "uint256"}
    ],
    "name": "SubscriptionCreated",
    "type": "event"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "authorizedPayers",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_subscriber", "type": "address"}],
    "name": "getSubscription",
    "outputs": [
      {"internalType": "uint256", "name": "amount", "type": "uint256"},
      {"internalType": "uint256", "name": "interval", "type": "uint256"},
      {"internalType": "uint256", "name": "lastPayment", "type": "uint256"},
      {"internalType": "bool", "name": "active", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "_subscriber", "type": "address"}],
    "name": "isPaymentDue",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "subscriptions",
    "outputs": [
      {"internalType": "address", "name": "subscriber", "type": "address"},
      {"internalType": "uint256", "name": "amount", "type": "uint256"},
      {"internalType": "uint256", "name": "interval", "type": "uint256"},
      {"internalType": "uint256", "name": "lastPayment", "type": "uint256"},
      {"internalType": "bool", "name": "active", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const

// Monad Testnet configuration
export const monadTestnet = {
  id: 10143,
  name: 'Monad Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'MON',
    symbol: 'MON',
  },
  rpcUrls: {
    default: { http: ['https://testnet-rpc.monad.xyz/'] },
  },
  blockExplorers: {
    default: {
      name: 'Monad Explorer',
      url: 'https://testnet.monadexplorer.com',
    },
  },
}

// Create clients with retry config
export const publicClient = createPublicClient({
  chain: monadTestnet,
  transport: http('https://testnet-rpc.monad.xyz/', {
    timeout: 30000,
    retryCount: 3,
    retryDelay: 1000,
  })
})

export function createWalletClientFromWindow() {
  if (typeof window !== 'undefined' && window.ethereum) {
    return createWalletClient({
      chain: monadTestnet,
      transport: custom(window.ethereum)
    })
  }
  return null
}

// Contract interaction functions
export async function createSubscription(
  walletClient: any,
  account: string,
  amount: string,
  intervalDays: number
) {
  try {
    const intervalSeconds = intervalDays * 24 * 60 * 60
    const amountWei = parseEther(amount)
    
    const hash = await walletClient.writeContract({
      account: account as `0x${string}`,
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'createSubscription',
      args: [amountWei, BigInt(intervalSeconds)],
      value: amountWei,
    })
    
    return hash
  } catch (error) {
    console.error('Error creating subscription:', error)
    throw error
  }
}

export async function cancelSubscription(
  walletClient: any,
  account: string
) {
  try {
    const hash = await walletClient.writeContract({
      account: account as `0x${string}`,
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'cancelSubscription',
    })
    
    return hash
  } catch (error) {
    console.error('Error cancelling subscription:', error)
    throw error
  }
}

export async function processPayment(
  walletClient: any,
  account: string,
  subscriberAddress: string,
  amount: string
) {
  try {
    const amountWei = parseEther(amount)
    
    const hash = await walletClient.writeContract({
      account: account as `0x${string}`,
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'processPayment',
      args: [subscriberAddress as `0x${string}`],
      value: amountWei,
    })
    
    return hash
  } catch (error) {
    console.error('Error processing payment:', error)
    throw error
  }
}

export async function getSubscription(subscriberAddress: string) {
  try {
    const result = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getSubscription',
      args: [subscriberAddress as `0x${string}`],
    })
    
    const [amount, interval, lastPayment, active] = result as [bigint, bigint, bigint, boolean]
    
    return {
      amount: formatEther(amount),
      interval: Number(interval),
      lastPayment: Number(lastPayment),
      active,
    }
  } catch (error: any) {
    console.error('Error getting subscription:', error)
    // Return null if user has no subscription or network error
    if (error.message?.includes('HTTP request failed') || 
        error.message?.includes('Failed to fetch')) {
      console.warn('Network error - RPC might be down or rate limited')
    }
    return null
  }
}

export async function isPaymentDue(subscriberAddress: string) {
  try {
    const result = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'isPaymentDue',
      args: [subscriberAddress as `0x${string}`],
    })
    
    return result as boolean
  } catch (error) {
    console.error('Error checking payment due:', error)
    return false
  }
}

export async function authorizePayer(
  walletClient: any,
  account: string,
  payerAddress: string
) {
  try {
    const hash = await walletClient.writeContract({
      account: account as `0x${string}`,
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'authorizePayer',
      args: [payerAddress as `0x${string}`],
    })
    
    return hash
  } catch (error) {
    console.error('Error authorizing payer:', error)
    throw error
  }
}

// Utility functions
export function formatInterval(seconds: number): string {
  const days = Math.floor(seconds / (24 * 60 * 60))
  if (days >= 365) {
    return `${Math.floor(days / 365)} year(s)`
  } else if (days >= 30) {
    return `${Math.floor(days / 30)} month(s)`
  } else if (days >= 7) {
    return `${Math.floor(days / 7)} week(s)`
  } else {
    return `${days} day(s)`
  }
}

export function getNextPaymentDate(lastPayment: number, interval: number): Date {
  return new Date((lastPayment + interval) * 1000)
}

export function isPaymentOverdue(lastPayment: number, interval: number): boolean {
  const nextPayment = lastPayment + interval
  const now = Math.floor(Date.now() / 1000)
  return now > nextPayment
}