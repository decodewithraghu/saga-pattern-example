import { ShippingService } from '../ShippingService';

describe('ShippingService', () => {
  let service: ShippingService;

  beforeEach(() => {
    service = new ShippingService();
  });

  describe('createShipment', () => {
    it('should successfully create a shipment', async () => {
      // Act
      const shipmentId = await service.createShipment('ORD-123', '123 Main St');

      // Assert
      expect(shipmentId).toMatch(/^SHIP-\d+-[a-z0-9]+$/);
    });

    it('should throw error for empty address', async () => {
      // Act & Assert
      await expect(service.createShipment('ORD-123', ''))
        .rejects
        .toThrow('Invalid shipping address');
    });

    it('should throw error for whitespace-only address', async () => {
      // Act & Assert
      await expect(service.createShipment('ORD-123', '   '))
        .rejects
        .toThrow('Invalid shipping address');
    });

    it('should generate unique shipment IDs', async () => {
      // Act
      const id1 = await service.createShipment('ORD-123', '123 Main St');
      const id2 = await service.createShipment('ORD-456', '456 Oak Ave');

      // Assert
      expect(id1).not.toBe(id2);
    });
  });

  describe('cancelShipment', () => {
    it('should cancel a shipment without error', async () => {
      // Arrange
      const shipmentId = await service.createShipment('ORD-123', '123 Main St');

      // Act & Assert
      await expect(service.cancelShipment(shipmentId))
        .resolves
        .not.toThrow();
    });
  });
});
