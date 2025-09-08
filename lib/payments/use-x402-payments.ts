'use client';

import { useState, useCallback, useMemo } from 'react';
import { useWalletClient, useAccount } from 'wagmi';
import { X402PaymentService, createX402PaymentService, PaymentRequest, PaymentResponse } from './x402-service';

export interface UseX402PaymentsReturn {
  // Payment service instance
  paymentService: X402PaymentService | null;
  
  // Payment state
  isProcessing: boolean;
  lastPayment: PaymentResponse | null;
  error: string | null;
  
  // Payment methods
  initiatePayment: (request: PaymentRequest) => Promise<PaymentResponse>;
  verifyPayment: (paymentId: string) => Promise<boolean>;
  checkBalance: () => Promise<{ balance: string; formattedBalance: string } | null>;
  getPaymentHistory: () => Promise<Array<any> | null>;
  estimateGasFees: (request: PaymentRequest) => Promise<any>;
  
  // Utility methods
  clearError: () => void;
  reset: () => void;
  
  // Connection state
  isConnected: boolean;
  address: string | undefined;
}

export function useX402Payments(): UseX402PaymentsReturn {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  
  // Payment state
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastPayment, setLastPayment] = useState<PaymentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Create payment service instance
  const paymentService = useMemo(() => {
    if (!walletClient) return null;
    
    try {
      return createX402PaymentService(walletClient);
    } catch (err) {
      console.error('Failed to create X402 payment service:', err);
      return null;
    }
  }, [walletClient]);

  // Clear error state
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Reset all state
  const reset = useCallback(() => {
    setIsProcessing(false);
    setLastPayment(null);
    setError(null);
  }, []);

  // Initiate payment
  const initiatePayment = useCallback(async (request: PaymentRequest): Promise<PaymentResponse> => {
    if (!paymentService) {
      const errorResponse = { success: false, error: 'Payment service not available. Please connect your wallet.' };
      setError(errorResponse.error);
      return errorResponse;
    }

    if (!isConnected || !address) {
      const errorResponse = { success: false, error: 'Wallet not connected' };
      setError(errorResponse.error);
      return errorResponse;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = await paymentService.initiatePayment(request);
      setLastPayment(response);
      
      if (!response.success) {
        setError(response.error || 'Payment failed');
      }
      
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Payment failed unexpectedly';
      setError(errorMessage);
      
      const errorResponse = { success: false, error: errorMessage };
      setLastPayment(errorResponse);
      return errorResponse;
    } finally {
      setIsProcessing(false);
    }
  }, [paymentService, isConnected, address]);

  // Verify payment
  const verifyPayment = useCallback(async (paymentId: string): Promise<boolean> => {
    if (!paymentService) {
      setError('Payment service not available');
      return false;
    }

    try {
      const result = await paymentService.verifyPayment(paymentId);
      
      if (result.error) {
        setError(result.error);
        return false;
      }
      
      return result.verified;
    } catch (err: any) {
      const errorMessage = err.message || 'Payment verification failed';
      setError(errorMessage);
      return false;
    }
  }, [paymentService]);

  // Check USDC balance
  const checkBalance = useCallback(async () => {
    if (!paymentService || !address) {
      setError('Payment service not available or wallet not connected');
      return null;
    }

    try {
      const result = await paymentService.checkUSDCBalance(address);
      
      if (result.error) {
        setError(result.error);
        return null;
      }
      
      return {
        balance: result.balance,
        formattedBalance: result.formattedBalance,
      };
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to check balance';
      setError(errorMessage);
      return null;
    }
  }, [paymentService, address]);

  // Get payment history
  const getPaymentHistory = useCallback(async () => {
    if (!paymentService || !address) {
      setError('Payment service not available or wallet not connected');
      return null;
    }

    try {
      const result = await paymentService.getPaymentHistory(address);
      
      if (result.error) {
        setError(result.error);
        return null;
      }
      
      return result.payments;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch payment history';
      setError(errorMessage);
      return null;
    }
  }, [paymentService, address]);

  // Estimate gas fees
  const estimateGasFees = useCallback(async (request: PaymentRequest) => {
    if (!paymentService) {
      setError('Payment service not available');
      return null;
    }

    try {
      const result = await paymentService.estimateGasFees(request);
      
      if (result.error) {
        setError(result.error);
        return null;
      }
      
      return result;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to estimate gas fees';
      setError(errorMessage);
      return null;
    }
  }, [paymentService]);

  return {
    paymentService,
    isProcessing,
    lastPayment,
    error,
    initiatePayment,
    verifyPayment,
    checkBalance,
    getPaymentHistory,
    estimateGasFees,
    clearError,
    reset,
    isConnected,
    address,
  };
}
