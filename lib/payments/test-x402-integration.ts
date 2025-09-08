/**
 * X402 Integration Test Suite
 * 
 * This file contains tests and utilities to verify the x402 payment flow
 * implementation for the Token Feedback Hub.
 */

import { WalletClient } from 'viem';
import { X402PaymentService, PaymentRequest, USDC_BASE_ADDRESS } from './x402-service';

export interface TestResult {
  testName: string;
  success: boolean;
  error?: string;
  data?: any;
  duration?: number;
}

export class X402IntegrationTester {
  private paymentService: X402PaymentService;
  private testResults: TestResult[] = [];

  constructor(walletClient: WalletClient, apiUrl?: string) {
    this.paymentService = new X402PaymentService({
      apiUrl: apiUrl || process.env.NEXT_PUBLIC_X402_API_URL || 'https://api.x402.com',
      walletClient,
      chainId: 8453, // Base mainnet
      tokenAddress: USDC_BASE_ADDRESS,
    });
  }

  /**
   * Run all integration tests
   */
  async runAllTests(userAddress: string): Promise<TestResult[]> {
    console.log('🚀 Starting X402 Integration Tests...');
    
    this.testResults = [];

    // Test 1: Check USDC Balance
    await this.testCheckBalance(userAddress);

    // Test 2: Estimate Gas Fees
    await this.testEstimateGasFees();

    // Test 3: Payment Flow (with small amount)
    await this.testPaymentFlow();

    // Test 4: Payment Verification
    await this.testPaymentVerification();

    // Test 5: Payment History
    await this.testPaymentHistory(userAddress);

    // Test 6: Error Handling
    await this.testErrorHandling();

    console.log('✅ X402 Integration Tests Complete');
    this.printTestSummary();

    return this.testResults;
  }

  /**
   * Test USDC balance checking
   */
  private async testCheckBalance(address: string): Promise<void> {
    const startTime = Date.now();
    
    try {
      const result = await this.paymentService.checkUSDCBalance(address);
      
      if (result.error) {
        this.addTestResult('Check USDC Balance', false, result.error);
        return;
      }

      // Validate response format
      const isValidBalance = typeof result.balance === 'string' && 
                           typeof result.formattedBalance === 'string' &&
                           !isNaN(parseFloat(result.formattedBalance));

      if (!isValidBalance) {
        this.addTestResult('Check USDC Balance', false, 'Invalid balance format');
        return;
      }

      this.addTestResult('Check USDC Balance', true, undefined, {
        balance: result.balance,
        formattedBalance: result.formattedBalance,
      }, Date.now() - startTime);

      console.log(`💰 USDC Balance: $${result.formattedBalance}`);
    } catch (error: any) {
      this.addTestResult('Check USDC Balance', false, error.message, undefined, Date.now() - startTime);
    }
  }

  /**
   * Test gas fee estimation
   */
  private async testEstimateGasFees(): Promise<void> {
    const startTime = Date.now();
    
    try {
      const testRequest: PaymentRequest = {
        amount: '0.01',
        recipient: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        description: 'Test gas estimation',
      };

      const result = await this.paymentService.estimateGasFees(testRequest);
      
      if (result.error) {
        this.addTestResult('Estimate Gas Fees', false, result.error);
        return;
      }

      // Validate response format
      const isValidEstimate = typeof result.gasEstimate === 'string' &&
                            typeof result.gasPriceGwei === 'string' &&
                            typeof result.estimatedCostETH === 'string';

      if (!isValidEstimate) {
        this.addTestResult('Estimate Gas Fees', false, 'Invalid gas estimate format');
        return;
      }

      this.addTestResult('Estimate Gas Fees', true, undefined, result, Date.now() - startTime);

      console.log(`⛽ Gas Estimate: ${result.gasEstimate} gas, ${result.gasPriceGwei} gwei, ~${result.estimatedCostETH} ETH`);
    } catch (error: any) {
      this.addTestResult('Estimate Gas Fees', false, error.message, undefined, Date.now() - startTime);
    }
  }

  /**
   * Test payment initiation (with very small amount)
   */
  private async testPaymentFlow(): Promise<void> {
    const startTime = Date.now();
    
    try {
      const testRequest: PaymentRequest = {
        amount: '0.01', // Very small test amount
        recipient: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        description: 'X402 Integration Test Payment',
        metadata: {
          test: true,
          timestamp: new Date().toISOString(),
        },
      };

      const result = await this.paymentService.initiatePayment(testRequest);
      
      if (!result.success) {
        // This might be expected if user doesn't have USDC or doesn't approve transaction
        this.addTestResult('Payment Flow', false, result.error || 'Payment failed');
        return;
      }

      // Validate successful response
      const isValidResponse = result.success &&
                            (result.transactionHash || result.paymentId);

      if (!isValidResponse) {
        this.addTestResult('Payment Flow', false, 'Invalid payment response format');
        return;
      }

      this.addTestResult('Payment Flow', true, undefined, {
        transactionHash: result.transactionHash,
        paymentId: result.paymentId,
      }, Date.now() - startTime);

      console.log(`💳 Payment initiated: ${result.transactionHash || result.paymentId}`);
    } catch (error: any) {
      this.addTestResult('Payment Flow', false, error.message, undefined, Date.now() - startTime);
    }
  }

  /**
   * Test payment verification
   */
  private async testPaymentVerification(): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Use a mock payment ID for testing
      const mockPaymentId = 'test-payment-id-' + Date.now();
      
      const result = await this.paymentService.verifyPayment(mockPaymentId);
      
      // For a mock payment ID, we expect this to fail gracefully
      if (result.error && result.error.includes('not found')) {
        this.addTestResult('Payment Verification', true, undefined, {
          message: 'Verification endpoint working (mock payment not found as expected)',
        }, Date.now() - startTime);
        return;
      }

      // If it somehow succeeds or fails differently, record that
      this.addTestResult('Payment Verification', result.verified, result.error, result, Date.now() - startTime);

      console.log(`🔍 Payment verification test completed`);
    } catch (error: any) {
      this.addTestResult('Payment Verification', false, error.message, undefined, Date.now() - startTime);
    }
  }

  /**
   * Test payment history retrieval
   */
  private async testPaymentHistory(address: string): Promise<void> {
    const startTime = Date.now();
    
    try {
      const result = await this.paymentService.getPaymentHistory(address);
      
      if (result.error) {
        this.addTestResult('Payment History', false, result.error);
        return;
      }

      // Validate response format
      const isValidHistory = Array.isArray(result.payments);

      if (!isValidHistory) {
        this.addTestResult('Payment History', false, 'Invalid payment history format');
        return;
      }

      this.addTestResult('Payment History', true, undefined, {
        paymentCount: result.payments.length,
        payments: result.payments.slice(0, 3), // Include first 3 for inspection
      }, Date.now() - startTime);

      console.log(`📜 Payment history: ${result.payments.length} payments found`);
    } catch (error: any) {
      this.addTestResult('Payment History', false, error.message, undefined, Date.now() - startTime);
    }
  }

  /**
   * Test error handling with invalid inputs
   */
  private async testErrorHandling(): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Test with invalid recipient address
      const invalidRequest: PaymentRequest = {
        amount: '1.00',
        recipient: 'invalid-address',
        description: 'Error handling test',
      };

      const result = await this.paymentService.initiatePayment(invalidRequest);
      
      // We expect this to fail
      if (result.success) {
        this.addTestResult('Error Handling', false, 'Expected payment to fail with invalid address');
        return;
      }

      // Check if error message is meaningful
      const hasGoodErrorMessage = result.error && result.error.length > 0;

      this.addTestResult('Error Handling', !!hasGoodErrorMessage, 
        hasGoodErrorMessage ? undefined : 'No error message provided', 
        { errorMessage: result.error }, 
        Date.now() - startTime);

      console.log(`🚨 Error handling test: ${result.error}`);
    } catch (error: any) {
      // Catching an exception is also valid error handling
      this.addTestResult('Error Handling', true, undefined, {
        caughtException: error.message,
      }, Date.now() - startTime);
    }
  }

  /**
   * Add test result to results array
   */
  private addTestResult(testName: string, success: boolean, error?: string, data?: any, duration?: number): void {
    this.testResults.push({
      testName,
      success,
      error,
      data,
      duration,
    });
  }

  /**
   * Print test summary to console
   */
  private printTestSummary(): void {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;

    console.log('\n📊 Test Summary:');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    if (failedTests > 0) {
      console.log('\n❌ Failed Tests:');
      this.testResults
        .filter(r => !r.success)
        .forEach(r => console.log(`  - ${r.testName}: ${r.error}`));
    }

    console.log('\n📋 Detailed Results:');
    this.testResults.forEach(r => {
      const status = r.success ? '✅' : '❌';
      const duration = r.duration ? ` (${r.duration}ms)` : '';
      console.log(`  ${status} ${r.testName}${duration}`);
      if (r.error) console.log(`    Error: ${r.error}`);
      if (r.data) console.log(`    Data:`, r.data);
    });
  }

  /**
   * Get test results
   */
  getTestResults(): TestResult[] {
    return this.testResults;
  }
}

/**
 * Utility function to run tests with a wallet client
 */
export async function runX402Tests(walletClient: WalletClient, userAddress: string): Promise<TestResult[]> {
  const tester = new X402IntegrationTester(walletClient);
  return await tester.runAllTests(userAddress);
}
