import { IPaymentService } from '../interfaces';

/**
 * Mock payment service for testing
 */
export class MockPaymentService implements IPaymentService {
  public processCallCount = 0;
  public refundCallCount = 0;
  public shouldFail = false;
  private lastTransactionId = 0;

  async processPayment(orderId: string, amount: number): Promise<string> {
    this.processCallCount++;
    
    if (this.shouldFail) {
      throw new Error('Payment processing failed');
    }
    
    return `TXN-${++this.lastTransactionId}`;
  }

  async refundPayment(transactionId: string): Promise<void> {
    this.refundCallCount++;
  }
}
