import { ISaga } from '../core';
import { OrderContext } from '../services';
import { ReserveInventoryStep } from './ReserveInventoryStep';
import { ProcessPaymentStep } from './ProcessPaymentStep';
import { CreateShipmentStep } from './CreateShipmentStep';

/**
 * Factory for creating order processing saga
 * Follows Dependency Inversion - returns ISaga abstraction
 */
export class OrderSagaFactory {
  static create(
    saga: ISaga<OrderContext>,
    reserveStep: ReserveInventoryStep,
    paymentStep: ProcessPaymentStep,
    shipmentStep: CreateShipmentStep
  ): ISaga<OrderContext> {
    return saga
      .addStep(reserveStep)
      .addStep(paymentStep)
      .addStep(shipmentStep);
  }
}
