import { Saga, ConsoleLogger } from './core';
import { 
  InventoryService, 
  PaymentService, 
  ShippingService,
  OrderContext 
} from './services';
import {
  ReserveInventoryStep,
  ProcessPaymentStep,
  CreateShipmentStep,
  OrderSagaFactory
} from './sagas';

/**
 * Demo application showing the Saga pattern in action
 */
async function main() {
  console.log('='.repeat(60));
  console.log('SAGA PATTERN DEMONSTRATION');
  console.log('Order Processing with SOLID Principles');
  console.log('='.repeat(60));
  console.log();

  // Initialize services (Dependency Injection)
  const logger = new ConsoleLogger();
  const inventoryService = new InventoryService();
  const paymentService = new PaymentService();
  const shippingService = new ShippingService();

  // Create saga steps
  const reserveInventoryStep = new ReserveInventoryStep(inventoryService);
  const processPaymentStep = new ProcessPaymentStep(paymentService);
  const createShipmentStep = new CreateShipmentStep(shippingService);

  // Build the saga using factory
  const orderSaga = OrderSagaFactory.create(
    new Saga<OrderContext>(logger),
    reserveInventoryStep,
    processPaymentStep,
    createShipmentStep
  );

  // Example 1: Successful order
  console.log('\n--- Example 1: Successful Order ---\n');
  const successfulOrder: OrderContext = {
    orderId: 'ORD-001',
    itemId: 'LAPTOP-XPS15',
    quantity: 1,
    amount: 1299.99,
    shippingAddress: '123 Tech Street, Silicon Valley, CA 94025'
  };

  const result1 = await orderSaga.execute(successfulOrder);
  
  if (result1.success) {
    console.log('\n✅ Order processed successfully!');
    console.log(`   Reservation ID: ${result1.data?.reservationId}`);
    console.log(`   Transaction ID: ${result1.data?.transactionId}`);
    console.log(`   Shipment ID: ${result1.data?.shipmentId}`);
  }

  // Example 2: Failed order (simulating insufficient inventory)
  console.log('\n\n--- Example 2: Failed Order (Insufficient Inventory) ---\n');
  const failedOrder: OrderContext = {
    orderId: 'ORD-002',
    itemId: 'RARE-ITEM',
    quantity: 150, // This will fail (>100)
    amount: 999.99,
    shippingAddress: '456 Main Street, New York, NY 10001'
  };

  const result2 = await orderSaga.execute(failedOrder);
  
  if (!result2.success) {
    console.log('\n❌ Order failed!');
    console.log(`   Error: ${result2.error?.message}`);
    console.log('   All compensating transactions were executed.');
  }

  // Example 3: Failed order (invalid address - will fail at shipping)
  console.log('\n\n--- Example 3: Failed Order (Invalid Address) ---\n');
  const invalidAddressOrder: OrderContext = {
    orderId: 'ORD-003',
    itemId: 'MOUSE-001',
    quantity: 2,
    amount: 49.99,
    shippingAddress: '' // Empty address will fail
  };

  const result3 = await orderSaga.execute(invalidAddressOrder);
  
  if (!result3.success) {
    console.log('\n❌ Order failed!');
    console.log(`   Error: ${result3.error?.message}`);
    console.log('   Payment and inventory were rolled back.');
  }

  console.log('\n' + '='.repeat(60));
  console.log('DEMONSTRATION COMPLETE');
  console.log('='.repeat(60));
  console.log('\nKey Takeaways:');
  console.log('✓ Saga pattern manages distributed transactions');
  console.log('✓ SOLID principles ensure maintainable, testable code');
  console.log('✓ Compensation logic automatically handles failures');
  console.log('✓ Each service is independent and replaceable');
  console.log();
}

// Run the demo
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
