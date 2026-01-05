import { BaseSagaStep } from '../core';
import { IInventoryService, OrderContext } from '../services';

/**
 * Saga step for reserving inventory
 * Follows Single Responsibility and Dependency Inversion principles
 */
export class ReserveInventoryStep extends BaseSagaStep<OrderContext, OrderContext> {
  constructor(private inventoryService: IInventoryService) {
    super('ReserveInventory');
  }

  protected async doExecute(context: OrderContext): Promise<OrderContext> {
    const reservationId = await this.inventoryService.reserveItem(
      context.itemId,
      context.quantity
    );

    // Update the original context object
    context.reservationId = reservationId;
    return context;
  }

  protected async doCompensate(context: OrderContext): Promise<void> {
    if (context.reservationId) {
      await this.inventoryService.releaseReservation(context.reservationId);
    }
  }
}
