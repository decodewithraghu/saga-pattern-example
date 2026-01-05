/**
 * Service interfaces following Dependency Inversion Principle
 * Business logic depends on these abstractions
 */

export interface IInventoryService {
  reserveItem(itemId: string, quantity: number): Promise<string>;
  releaseReservation(reservationId: string): Promise<void>;
}

export interface IPaymentService {
  processPayment(orderId: string, amount: number): Promise<string>;
  refundPayment(transactionId: string): Promise<void>;
}

export interface IShippingService {
  createShipment(orderId: string, address: string): Promise<string>;
  cancelShipment(shipmentId: string): Promise<void>;
}

/**
 * Order context passed through the saga
 */
export interface OrderContext {
  orderId: string;
  itemId: string;
  quantity: number;
  amount: number;
  shippingAddress: string;
  reservationId?: string;
  transactionId?: string;
  shipmentId?: string;
}
