import { BaseSagaStep } from '../core';
import { IShippingService, OrderContext } from '../services';

/**
 * Saga step for creating shipment
 * Follows Single Responsibility and Dependency Inversion principles
 */
export class CreateShipmentStep extends BaseSagaStep<OrderContext, OrderContext> {
  constructor(private shippingService: IShippingService) {
    super('CreateShipment');
  }

  protected async doExecute(context: OrderContext): Promise<OrderContext> {
    const shipmentId = await this.shippingService.createShipment(
      context.orderId,
      context.shippingAddress
    );

    // Update the original context object
    context.shipmentId = shipmentId;
    return context;
  }

  protected async doCompensate(context: OrderContext): Promise<void> {
    if (context.shipmentId) {
      await this.shippingService.cancelShipment(context.shipmentId);
    }
  }
}
