import { IShippingService } from '../interfaces';

/**
 * Mock shipping service for testing
 */
export class MockShippingService implements IShippingService {
  public createCallCount = 0;
  public cancelCallCount = 0;
  public shouldFail = false;
  private lastShipmentId = 0;

  async createShipment(orderId: string, address: string): Promise<string> {
    this.createCallCount++;
    
    if (this.shouldFail) {
      throw new Error('Shipment creation failed');
    }
    
    return `SHIP-${++this.lastShipmentId}`;
  }

  async cancelShipment(shipmentId: string): Promise<void> {
    this.cancelCallCount++;
  }
}
