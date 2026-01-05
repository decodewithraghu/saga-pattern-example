import { CreateShipmentStep } from '../CreateShipmentStep';
import { OrderContext } from '../../services';
import { MockShippingService } from '../../services/__tests__/MockShippingService';

describe('CreateShipmentStep', () => {
  let shippingService: MockShippingService;
  let step: CreateShipmentStep;

  beforeEach(() => {
    shippingService = new MockShippingService();
    step = new CreateShipmentStep(shippingService);
  });

  describe('execute', () => {
    it('should create shipment and return updated context', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St',
        reservationId: 'RES-123',
        transactionId: 'TXN-123'
      };

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.shipmentId).toBe('SHIP-1');
      expect(shippingService.createCallCount).toBe(1);
    });

    it('should return failure when shipping service fails', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St'
      };
      shippingService.shouldFail = true;

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Shipment creation failed');
    });
  });

  describe('compensate', () => {
    it('should cancel shipment when shipmentId exists', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St',
        shipmentId: 'SHIP-123'
      };

      // Act
      await step.compensate(context);

      // Assert
      expect(shippingService.cancelCallCount).toBe(1);
    });

    it('should not call cancel when shipmentId does not exist', async () => {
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
      expect(shippingService.cancelCallCount).toBe(0);
    });
  });

  describe('name', () => {
    it('should have correct name', () => {
      expect(step.name).toBe('CreateShipment');
    });
  });
});
