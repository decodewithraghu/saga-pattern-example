import { IPaymentService } from './interfaces';

/**
 * Mock payment service for demonstration
 * In a real system, this would integrate with a payment gateway
 */
export class PaymentService implements IPaymentService {
  private transactions = new Map<string, { orderId: string; amount: number }>();

  async processPayment(orderId: string, amount: number): Promise<string> {
    // Simulate network delay
    await this.delay(150);

    // Simulate payment failure for testing
    if (amount < 0) {
      throw new Error('Invalid payment amount');
    }

    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.transactions.set(transactionId, { orderId, amount });
    
    return transactionId;
  }

  async refundPayment(transactionId: string): Promise<void> {
    await this.delay(100);
    this.transactions.delete(transactionId);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
