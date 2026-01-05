import { ReserveInventoryStep } from '../ReserveInventoryStep';
import { OrderContext } from '../../services';
import { MockInventoryService } from '../../services/__tests__/MockInventoryService';

describe('ReserveInventoryStep', () => {
  let inventoryService: MockInventoryService;
  let step: ReserveInventoryStep;

  beforeEach(() => {
    inventoryService = new MockInventoryService();
    step = new ReserveInventoryStep(inventoryService);
  });

  describe('execute', () => {
    it('should reserve inventory and return updated context', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St'
      };

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.reservationId).toBe('RES-1');
      expect(inventoryService.reserveCallCount).toBe(1);
    });

    it('should return failure when inventory service fails', async () => {
      // Arrange
      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 100,
        shippingAddress: '123 Main St'
      };
      inventoryService.shouldFail = true;

      // Act
      const result = await step.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Inventory reservation failed');
    });
  });

  describe('compensate', () => {
    it('should release reservation when reservationId exists', async () => {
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
      await step.compensate(context);

      // Assert
      expect(inventoryService.releaseCallCount).toBe(1);
    });

    it('should not call release when reservationId does not exist', async () => {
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
      expect(inventoryService.releaseCallCount).toBe(0);
    });
  });

  describe('name', () => {
    it('should have correct name', () => {
      expect(step.name).toBe('ReserveInventory');
    });
  });
});
