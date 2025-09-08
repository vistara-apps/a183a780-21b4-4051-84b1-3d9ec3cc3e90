import axios, { AxiosInstance } from 'axios';
import { WalletClient } from 'viem';
import { base } from 'viem/chains';

// USDC contract address on Base
export const USDC_BASE_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

// X402 payment configuration
export interface X402Config {
  apiUrl: string;
  walletClient: WalletClient;
  chainId: number;
  tokenAddress: string;
}

// Payment request interface
export interface PaymentRequest {
  amount: string; // Amount in USDC (e.g., "1.50")
  recipient: string; // Recipient address
  description?: string;
  metadata?: Record<string, any>;
}

// Payment response interface
export interface PaymentResponse {
  success: boolean;
  transactionHash?: string;
  error?: string;
  paymentId?: string;
}

export class X402PaymentService {
  private client: AxiosInstance;
  private config: X402Config;

  constructor(config: X402Config) {
    this.config = config;
    
    // Create axios instance with x402 headers
    this.client = axios.create({
      baseURL: config.apiUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-Payment-Chain-Id': config.chainId.toString(),
        'X-Payment-Token': config.tokenAddress,
      },
    });

    // Add request interceptor for x402 payment headers
    this.client.interceptors.request.use(async (requestConfig) => {
      // In a real implementation, this would:
      // 1. Check if payment is required (402 response)
      // 2. Sign payment request with wallet
      // 3. Add payment proof to headers
      
      // For now, we'll add basic x402 headers
      if (requestConfig.headers) {
        requestConfig.headers['X-Wallet-Address'] = await this.getWalletAddress();
        requestConfig.headers['X-Payment-Ready'] = 'true';
      }
      
      return requestConfig;
    });

    // Add response interceptor for handling 402 Payment Required
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 402) {
          // Handle payment required response
          const paymentInfo = error.response.data;
          console.log('Payment required:', paymentInfo);
          
          // In a real implementation, this would trigger the payment flow
          // For now, we'll return a structured error
          throw new Error(`Payment required: ${paymentInfo.amount} ${paymentInfo.token}`);
        }
        throw error;
      }
    );
  }

  private async getWalletAddress(): Promise<string> {
    try {
      const addresses = await this.config.walletClient.getAddresses();
      return addresses[0] || '';
    } catch (error) {
      console.error('Failed to get wallet address:', error);
      return '';
    }
  }

  /**
   * Initialize payment flow with x402 headers
   */
  async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      // Convert amount to wei (USDC has 6 decimals)
      const amountInWei = BigInt(Math.floor(parseFloat(request.amount) * 1_000_000));

      // Create payment request with x402 headers
      const paymentData = {
        amount: amountInWei.toString(),
        recipient: request.recipient,
        token: this.config.tokenAddress,
        description: request.description || 'Token Feedback Hub Payment',
        metadata: request.metadata || {},
      };

      console.log('Initiating X402 payment:', paymentData);

      // For demonstration purposes, we'll simulate the payment flow
      // In a real implementation, this would:
      // 1. Make request to x402 API
      // 2. Handle 402 Payment Required response
      // 3. Sign and submit payment transaction
      // 4. Return transaction hash

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate mock transaction hash for demo
      const mockTxHash = `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
      const mockPaymentId = `payment_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      // For demo, we'll simulate success most of the time
      if (Math.random() > 0.1) { // 90% success rate for demo
        return {
          success: true,
          transactionHash: mockTxHash,
          paymentId: mockPaymentId,
        };
      } else {
        throw new Error('Simulated payment failure for demo');
      }

      // Uncomment this for real x402 API integration:
      /*
      const response = await this.client.post('/payments', paymentData);
      return {
        success: true,
        transactionHash: response.data.transactionHash,
        paymentId: response.data.paymentId,
      };
      */
    } catch (error: any) {
      console.error('X402 Payment failed:', error);
      
      return {
        success: false,
        error: error.message || 'Payment failed',
      };
    }
  }

  /**
   * Verify payment status
   */
  async verifyPayment(paymentId: string): Promise<{
    verified: boolean;
    transactionHash?: string;
    confirmations?: number;
    error?: string;
  }> {
    try {
      const response = await this.client.get(`/payments/${paymentId}/verify`);
      
      return {
        verified: response.data.verified,
        transactionHash: response.data.transactionHash,
        confirmations: response.data.confirmations,
      };
    } catch (error: any) {
      console.error('Payment verification failed:', error);
      
      return {
        verified: false,
        error: error.message || 'Verification failed',
      };
    }
  }

  /**
   * Get payment history
   */
  async getPaymentHistory(userAddress: string): Promise<{
    payments: Array<{
      paymentId: string;
      amount: string;
      recipient: string;
      transactionHash: string;
      timestamp: string;
      status: 'pending' | 'confirmed' | 'failed';
    }>;
    error?: string;
  }> {
    try {
      const response = await this.client.get(`/payments/history/${userAddress}`);
      
      return {
        payments: response.data.payments,
      };
    } catch (error: any) {
      console.error('Failed to fetch payment history:', error);
      
      return {
        payments: [],
        error: error.message || 'Failed to fetch payment history',
      };
    }
  }

  /**
   * Check USDC balance
   */
  async checkUSDCBalance(address: string): Promise<{
    balance: string;
    formattedBalance: string;
    error?: string;
  }> {
    try {
      console.log('Checking USDC balance for:', address);

      // For demonstration, return mock balance
      // In a real implementation, this would query the USDC contract on Base
      const mockBalance = Math.floor(Math.random() * 1000 * 1_000_000); // Random balance up to 1000 USDC
      const formattedBalance = (mockBalance / 1_000_000).toFixed(2);
      
      return {
        balance: mockBalance.toString(),
        formattedBalance,
      };

      // Uncomment for real API integration:
      /*
      const response = await this.client.get(`/balance/${address}?token=${this.config.tokenAddress}`);
      const balance = response.data.balance;
      const formattedBalance = (parseInt(balance) / 1_000_000).toFixed(2);
      
      return {
        balance,
        formattedBalance,
      };
      */
    } catch (error: any) {
      console.error('Failed to check USDC balance:', error);
      
      return {
        balance: '0',
        formattedBalance: '0.00',
        error: error.message || 'Failed to check balance',
      };
    }
  }

  /**
   * Estimate gas fees for payment
   */
  async estimateGasFees(request: PaymentRequest): Promise<{
    gasEstimate: string;
    gasPriceGwei: string;
    estimatedCostETH: string;
    error?: string;
  }> {
    try {
      const amountInWei = BigInt(Math.floor(parseFloat(request.amount) * 1_000_000));
      
      const response = await this.client.post('/payments/estimate', {
        amount: amountInWei.toString(),
        recipient: request.recipient,
        token: this.config.tokenAddress,
      });
      
      return {
        gasEstimate: response.data.gasEstimate,
        gasPriceGwei: response.data.gasPriceGwei,
        estimatedCostETH: response.data.estimatedCostETH,
      };
    } catch (error: any) {
      console.error('Failed to estimate gas fees:', error);
      
      return {
        gasEstimate: '0',
        gasPriceGwei: '0',
        estimatedCostETH: '0',
        error: error.message || 'Failed to estimate gas fees',
      };
    }
  }
}

// Factory function to create X402 payment service
export function createX402PaymentService(
  walletClient: WalletClient,
  apiUrl: string = process.env.NEXT_PUBLIC_X402_API_URL || 'https://api.x402.com'
): X402PaymentService {
  return new X402PaymentService({
    apiUrl,
    walletClient,
    chainId: base.id,
    tokenAddress: USDC_BASE_ADDRESS,
  });
}
