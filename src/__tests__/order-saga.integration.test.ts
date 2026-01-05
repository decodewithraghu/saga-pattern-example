import { Saga } from '../core/Saga';
import { OrderContext } from '../services';
import { 
  ReserveInventoryStep,
  ProcessPaymentStep,
  CreateShipmentStep,
  OrderSagaFactory
} from '../sagas';
import { MockLogger } from '../core/__tests__/MockLogger';
import { MockInventoryService } from '../services/__tests__/MockInventoryService';
import { MockPaymentService } from '../services/__tests__/MockPaymentService';
import { MockShippingService } from '../services/__tests__/MockShippingService';

describe('Order Saga Integration', () => {
  let logger: MockLogger;
  let inventoryService: MockInventoryService;
  let paymentService: MockPaymentService;
  let shippingService: MockShippingService;

  beforeEach(() => {
    logger = new MockLogger();
    inventoryService = new MockInventoryService();
    paymentService = new MockPaymentService();
    shippingService = new MockShippingService();
  });

  describe('Successful Order Processing', () => {
    it('should complete all steps successfully', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St, City, State 12345'
      };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data?.reservationId).toBeDefined();
      expect(result.data?.transactionId).toBeDefined();
      expect(result.data?.shipmentId).toBeDefined();
      
      // Verify all services were called
      expect(inventoryService.reserveCallCount).toBe(1);
      expect(paymentService.processCallCount).toBe(1);
      expect(shippingService.createCallCount).toBe(1);
      
      // Verify no compensation occurred
      expect(inventoryService.releaseCallCount).toBe(0);
      expect(paymentService.refundCallCount).toBe(0);
      expect(shippingService.cancelCallCount).toBe(0);
    });
  });

  describe('Failed Order Processing with Compensation', () => {
    it('should compensate when payment fails', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      paymentService.shouldFail = true;

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St'
      };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Payment processing failed');
      
      // Verify inventory was reserved but payment failed
      expect(inventoryService.reserveCallCount).toBe(1);
      expect(paymentService.processCallCount).toBe(1);
      expect(shippingService.createCallCount).toBe(0);
      
      // Verify compensation occurred for inventory only
      expect(inventoryService.releaseCallCount).toBe(1);
      expect(paymentService.refundCallCount).toBe(0);
      expect(shippingService.cancelCallCount).toBe(0);
    });

    it('should compensate when shipping fails', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      shippingService.shouldFail = true;

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St'
      };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Shipment creation failed');
      
      // Verify all steps up to shipping were executed
      expect(inventoryService.reserveCallCount).toBe(1);
      expect(paymentService.processCallCount).toBe(1);
      expect(shippingService.createCallCount).toBe(1);
      
      // Verify compensation occurred in reverse order
      expect(paymentService.refundCallCount).toBe(1);
      expect(inventoryService.releaseCallCount).toBe(1);
      expect(shippingService.cancelCallCount).toBe(0);
    });

    it('should compensate when inventory reservation fails', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      inventoryService.shouldFail = true;

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St'
      };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('Inventory reservation failed');
      
      // Verify only inventory was attempted
      expect(inventoryService.reserveCallCount).toBe(1);
      expect(paymentService.processCallCount).toBe(0);
      expect(shippingService.createCallCount).toBe(0);
      
      // Verify no compensation (nothing succeeded before failure)
      expect(inventoryService.releaseCallCount).toBe(0);
      expect(paymentService.refundCallCount).toBe(0);
      expect(shippingService.cancelCallCount).toBe(0);
    });
  });

  describe('Logging', () => {
    it('should log execution steps', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St'
      };

      // Act
      await saga.execute(context);

      // Assert
      expect(logger.logs.length).toBeGreaterThan(0);
      expect(logger.logs.some(l => l.message.includes('Starting saga'))).toBe(true);
      expect(logger.logs.some(l => l.message.includes('ReserveInventory'))).toBe(true);
      expect(logger.logs.some(l => l.message.includes('ProcessPayment'))).toBe(true);
      expect(logger.logs.some(l => l.message.includes('CreateShipment'))).toBe(true);
    });

    it('should log compensation steps', async () => {
      // Arrange
      const saga = OrderSagaFactory.create(
        new Saga<OrderContext>(logger),
        new ReserveInventoryStep(inventoryService),
        new ProcessPaymentStep(paymentService),
        new CreateShipmentStep(shippingService)
      );

      paymentService.shouldFail = true;

      const context: OrderContext = {
        orderId: 'ORD-123',
        itemId: 'ITEM-456',
        quantity: 2,
        amount: 99.99,
        shippingAddress: '123 Main St'
      };

      // Act
      await saga.execute(context);

      // Assert
      expect(logger.hasWarnLog()).toBe(true);
      expect(logger.logs.some(l => l.message.includes('compensation'))).toBe(true);
    });
  });
});
