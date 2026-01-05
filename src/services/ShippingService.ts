import { IShippingService } from './interfaces';

/**
 * Mock shipping service for demonstration
 * In a real system, this would integrate with a shipping provider
 */
export class ShippingService implements IShippingService {
  private shipments = new Map<string, { orderId: string; address: string }>();

  async createShipment(orderId: string, address: string): Promise<string> {
    // Simulate network delay
    await this.delay(120);

    // Simulate failure for testing
    if (!address || address.trim().length === 0) {
      throw new Error('Invalid shipping address');
    }

    const shipmentId = `SHIP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.shipments.set(shipmentId, { orderId, address });
    
    return shipmentId;
  }

  async cancelShipment(shipmentId: string): Promise<void> {
    await this.delay(80);
    this.shipments.delete(shipmentId);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
