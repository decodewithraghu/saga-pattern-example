import { IInventoryService } from './interfaces';

/**
 * Mock inventory service for demonstration
 * In a real system, this would interact with an inventory database/API
 */
export class InventoryService implements IInventoryService {
  private reservations = new Map<string, { itemId: string; quantity: number }>();

  async reserveItem(itemId: string, quantity: number): Promise<string> {
    // Simulate network delay
    await this.delay(100);

    // Simulate occasional failure for testing
    if (quantity > 100) {
      throw new Error('Insufficient inventory');
    }

    const reservationId = `RES-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.reservations.set(reservationId, { itemId, quantity });
    
    return reservationId;
  }

  async releaseReservation(reservationId: string): Promise<void> {
    await this.delay(50);
    this.reservations.delete(reservationId);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
