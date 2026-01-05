import { IInventoryService } from '../interfaces';

/**
 * Mock inventory service for testing
 */
export class MockInventoryService implements IInventoryService {
  public reserveCallCount = 0;
  public releaseCallCount = 0;
  public shouldFail = false;
  private lastReservationId = 0;

  async reserveItem(itemId: string, quantity: number): Promise<string> {
    this.reserveCallCount++;
    
    if (this.shouldFail) {
      throw new Error('Inventory reservation failed');
    }
    
    return `RES-${++this.lastReservationId}`;
  }

  async releaseReservation(reservationId: string): Promise<void> {
    this.releaseCallCount++;
  }
}
