import { ProcessPaymentStep } from '../ProcessPaymentStep';
import { OrderContext } from '../../services';
import { MockPaymentService } from '../../services/__tests__/MockPaymentService';

describe('ProcessPaymentStep', () => {
  let paymentService: MockPaymentService;
  let step: ProcessPaymentStep;

  beforeEach(() => {
    paymentService = new MockPaymentService();
    step = new ProcessPaymentStep(paymentService);
  });

  describe('execute', () => {
    it('should process payment and return updated context', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St',
        reservationId: 'RES-123'
      };

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.transactionId).toBe('TXN-1');
      expect(paymentService.processCallCount).toBe(1);
    });

    it('should return failure when payment service fails', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St'
      };
      paymentService.shouldFail = true;

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Payment processing failed');
    });
  });

  describe('compensate', () => {
    it('should refund payment when transactionId exists', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St',
        transactionId: 'TXN-123'
      };

      // Act
      await step.compensate(context);

      // Assert
      expect(paymentService.refundCallCount).toBe(1);
    });

    it('should not call refund when transactionId does not exist', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St'
      };

      // Act
      await step.compensate(context);

      // Assert
      expect(paymentService.refundCallCount).toBe(0);
    });
  });

  describe('name', () => {
    it('should have correct name', () => {
      expect(step.name).toBe('ProcessPayment');
    });
  });
});
