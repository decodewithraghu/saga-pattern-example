import { PaymentService } from '../PaymentService';

describe('PaymentService', () => {
  let service: PaymentService;

  beforeEach(() => {
    service = new PaymentService();
  });

  describe('processPayment', () => {
    it('should successfully process a payment', async () => {
      // Act
      const transactionId = await service.processPayment('ORD-123', 99.99);

      // Assert
      expect(transactionId).toMatch(/^TXN-\d+-[a-z0-9]+$/);
    });

    it('should throw error for negative amounts', async () => {
      // Act & Assert
      await expect(service.processPayment('ORD-123', -50))
        .rejects
        .toThrow('Invalid payment amount');
    });

    it('should allow zero amount payments', async () => {
      // Act
      const transactionId = await service.processPayment('ORD-123', 0);

      // Assert
      expect(transactionId).toMatch(/^TXN-\d+-[a-z0-9]+$/);
    });

    it('should generate unique transaction IDs', async () => {
      // Act
      const id1 = await service.processPayment('ORD-123', 50);
      const id2 = await service.processPayment('ORD-456', 75);

      // Assert
      expect(id1).not.toBe(id2);
    });
  });

  describe('refundPayment', () => {
    it('should refund a payment without error', async () => {
      // Arrange
      const transactionId = await service.processPayment('ORD-123', 99.99);

      // Act & Assert
      await expect(service.refundPayment(transactionId))
        .resolves
        .not.toThrow();
    });
  });
});
