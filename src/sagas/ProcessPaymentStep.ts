import { BaseSagaStep } from '../core';
import { IPaymentService, OrderContext } from '../services';

/**
 * Saga step for processing payment
 * Follows Single Responsibility and Dependency Inversion principles
 */
export class ProcessPaymentStep extends BaseSagaStep<OrderContext, OrderContext> {
  constructor(private paymentService: IPaymentService) {
    super('ProcessPayment');
  }

  protected async doExecute(context: OrderContext): Promise<OrderContext> {
    const transactionId = await this.paymentService.processPayment(
      context.orderId,
      context.amount
    );

    // Update the original context object
    context.transactionId = transactionId;
    return context;
  }

  protected async doCompensate(context: OrderContext): Promise<void> {
    if (context.transactionId) {
      await this.paymentService.refundPayment(context.transactionId);
    }
  }
}
