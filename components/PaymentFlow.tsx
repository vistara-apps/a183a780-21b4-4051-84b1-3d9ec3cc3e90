'use client';

import { useState, useEffect } from 'react';
import { useX402Payments } from '@/lib/payments/use-x402-payments';
import { PaymentRequest } from '@/lib/payments/x402-service';
import { CreditCard, DollarSign, CheckCircle, AlertCircle, Loader2, Wallet } from 'lucide-react';

interface PaymentFlowProps {
  onPaymentSuccess?: (transactionHash: string) => void;
  onPaymentError?: (error: string) => void;
  defaultAmount?: string;
  defaultRecipient?: string;
  className?: string;
}

export function PaymentFlow({
  onPaymentSuccess,
  onPaymentError,
  defaultAmount = '1.00',
  defaultRecipient = '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6', // Example recipient
  className = '',
}: PaymentFlowProps) {
  const {
    isProcessing,
    lastPayment,
    error,
    initiatePayment,
    verifyPayment,
    checkBalance,
    clearError,
    reset,
    isConnected,
    address,
  } = useX402Payments();

  // Form state
  const [amount, setAmount] = useState(defaultAmount);
  const [recipient, setRecipient] = useState(defaultRecipient);
  const [description, setDescription] = useState('');
  
  // Balance state
  const [balance, setBalance] = useState<{ balance: string; formattedBalance: string } | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);

  // Payment verification state
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  // Load balance when connected
  useEffect(() => {
    if (isConnected && address) {
      loadBalance();
    }
  }, [isConnected, address]);

  // Handle payment success/error callbacks
  useEffect(() => {
    if (lastPayment?.success && lastPayment.transactionHash) {
      onPaymentSuccess?.(lastPayment.transactionHash);
    } else if (lastPayment?.error) {
      onPaymentError?.(lastPayment.error);
    }
  }, [lastPayment, onPaymentSuccess, onPaymentError]);

  const loadBalance = async () => {
    setLoadingBalance(true);
    const balanceResult = await checkBalance();
    setBalance(balanceResult);
    setLoadingBalance(false);
  };

  const handlePayment = async () => {
    if (!amount || !recipient) {
      return;
    }

    clearError();
    setVerified(false);

    const paymentRequest: PaymentRequest = {
      amount,
      recipient,
      description: description || `Payment from Token Feedback Hub - ${amount} USDC`,
      metadata: {
        source: 'token-feedback-hub',
        timestamp: new Date().toISOString(),
      },
    };

    const result = await initiatePayment(paymentRequest);
    
    // If payment was successful, start verification process
    if (result.success && result.paymentId) {
      startVerification(result.paymentId);
    }
  };

  const startVerification = async (paymentId: string) => {
    setVerifying(true);
    
    // Poll for verification (in a real app, you might use websockets)
    const maxAttempts = 10;
    let attempts = 0;
    
    const checkVerification = async () => {
      attempts++;
      const isVerified = await verifyPayment(paymentId);
      
      if (isVerified) {
        setVerified(true);
        setVerifying(false);
        return;
      }
      
      if (attempts < maxAttempts) {
        setTimeout(checkVerification, 3000); // Check every 3 seconds
      } else {
        setVerifying(false);
        // Could set an error here if verification times out
      }
    };
    
    checkVerification();
  };

  const handleReset = () => {
    reset();
    setVerified(false);
    setVerifying(false);
    setAmount(defaultAmount);
    setRecipient(defaultRecipient);
    setDescription('');
  };

  if (!isConnected) {
    return (
      <div className={`glass-card p-6 rounded-lg ${className}`}>
        <div className="text-center">
          <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Connect Your Wallet</h3>
          <p className="text-gray-600">Please connect your wallet to use the payment feature.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`glass-card p-6 rounded-lg ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">X402 Payment Flow</h3>
          <p className="text-sm text-gray-600">Pay with USDC on Base</p>
        </div>
      </div>

      {/* Balance Display */}
      {balance && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">USDC Balance</span>
            </div>
            <div className="text-right">
              {loadingBalance ? (
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              ) : (
                <span className="text-lg font-bold text-blue-900">${balance.formattedBalance}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment Form */}
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount (USDC)
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="1.00"
            disabled={isProcessing}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm"
            placeholder="0x..."
            disabled={isProcessing}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Payment description..."
            disabled={isProcessing}
          />
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm font-medium text-red-900">Payment Error</span>
          </div>
          <p className="text-sm text-red-700 mt-1">{error}</p>
        </div>
      )}

      {/* Success Display */}
      {lastPayment?.success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-900">Payment Initiated</span>
          </div>
          {lastPayment.transactionHash && (
            <p className="text-sm text-green-700 mt-1 font-mono">
              TX: {lastPayment.transactionHash.slice(0, 10)}...{lastPayment.transactionHash.slice(-8)}
            </p>
          )}
        </div>
      )}

      {/* Verification Status */}
      {verifying && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-yellow-600" />
            <span className="text-sm font-medium text-yellow-900">Verifying Payment...</span>
          </div>
          <p className="text-sm text-yellow-700 mt-1">Waiting for transaction confirmation</p>
        </div>
      )}

      {verified && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-900">Payment Verified!</span>
          </div>
          <p className="text-sm text-green-700 mt-1">Transaction has been confirmed on Base</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handlePayment}
          disabled={isProcessing || !amount || !recipient}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              Pay ${amount} USDC
            </>
          )}
        </button>

        {(lastPayment || error) && (
          <button
            onClick={handleReset}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Connected Address */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
        </p>
      </div>
    </div>
  );
}
