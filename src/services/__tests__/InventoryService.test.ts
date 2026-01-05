import { InventoryService } from '../InventoryService';

describe('InventoryService', () => {
  let service: InventoryService;

  beforeEach(() => {
    service = new InventoryService();
  });

  describe('reserveItem', () => {
    it('should successfully reserve inventory', async () => {
      // Act
      const reservationId = await service.reserveItem('ITEM-123', 10);

      // Assert
      expect(reservationId).toMatch(/^RES-\d+-[a-z0-9]+$/);
    });

    it('should throw error when quantity exceeds limit', async () => {
      // Act & Assert
      await expect(service.reserveItem('ITEM-123', 150))
        .rejects
        .toThrow('Insufficient inventory');
    });

    it('should generate unique reservation IDs', async () => {
      // Act
      const id1 = await service.reserveItem('ITEM-123', 5);
      const id2 = await service.reserveItem('ITEM-456', 3);

      // Assert
      expect(id1).not.toBe(id2);
    });
  });

  describe('releaseReservation', () => {
    it('should release a reservation without error', async () => {
      // Arrange
      const reservationId = await service.reserveItem('ITEM-123', 10);

      // Act & Assert
      await expect(service.releaseReservation(reservationId))
        .resolves
        .not.toThrow();
    });
  });
});
