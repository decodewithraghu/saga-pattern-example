# SOLID Principles Implementation Guide

This document explains how each SOLID principle is applied in this Saga pattern implementation.

## Single Responsibility Principle (SRP)

> A class should have one, and only one, reason to change.

### Examples in this project:

1. **`Saga` class** ([Saga.ts](src/core/Saga.ts))
   - Single responsibility: Orchestrate saga execution
   - Only changes if saga orchestration logic changes

2. **`BaseSagaStep` class** ([BaseSagaStep.ts](src/core/BaseSagaStep.ts))
   - Single responsibility: Provide error handling template for steps
   - Only changes if error handling strategy changes

3. **`ReserveInventoryStep` class** ([ReserveInventoryStep.ts](src/sagas/ReserveInventoryStep.ts))
   - Single responsibility: Reserve inventory and handle compensation
   - Only changes if inventory reservation logic changes

4. **Service classes** (InventoryService, PaymentService, ShippingService)
   - Each has a single responsibility for its domain

## Open/Closed Principle (OCP)

> Software entities should be open for extension, but closed for modification.

### Examples in this project:

1. **`BaseSagaStep` abstract class**
   ```typescript
   abstract class BaseSagaStep<TInput, TOutput> {
     // Template method - closed for modification
     async execute(context: TInput): Promise<StepResult<TOutput>>
     
     // Hook methods - open for extension
     protected abstract doExecute(context: TInput): Promise<TOutput>;
     protected abstract doCompensate(context: TInput): Promise<void>;
   }
   ```
   - The error handling logic is **closed** for modification
   - New step types can be created by **extending** the class

2. **Adding new saga steps**
   - Create new step by extending `BaseSagaStep`
   - No need to modify existing code

## Liskov Substitution Principle (LSP)

> Derived classes must be substitutable for their base classes.

### Examples in this project:

1. **Step implementations**
   ```typescript
   // All these can be used interchangeably as ISagaStep
   const step: ISagaStep = new ReserveInventoryStep(service);
   const step: ISagaStep = new ProcessPaymentStep(service);
   const step: ISagaStep = new CreateShipmentStep(service);
   ```

2. **Service implementations**
   ```typescript
   // Real or mock services are interchangeable
   const service: IInventoryService = new InventoryService();
   const service: IInventoryService = new MockInventoryService();
   ```

3. **Logger implementations**
   ```typescript
   const logger: ILogger = new ConsoleLogger();
   const logger: ILogger = new MockLogger(); // Used in tests
   ```

## Interface Segregation Principle (ISP)

> Clients should not be forced to depend on interfaces they don't use.

### Examples in this project:

1. **Focused interfaces**
   - `ISagaStep`: Only `name`, `execute`, and `compensate`
   - `ILogger`: Only `info`, `error`, and `warn`
   - `IInventoryService`: Only inventory-related methods
   - `IPaymentService`: Only payment-related methods
   - `IShippingService`: Only shipping-related methods

2. **No "god interfaces"**
   - Instead of one large `IOrderService` with all methods
   - We have separate, focused interfaces for each concern

## Dependency Inversion Principle (DIP)

> High-level modules should not depend on low-level modules. Both should depend on abstractions.

### Examples in this project:

1. **Saga depends on abstractions**
   ```typescript
   class Saga {
     constructor(private readonly logger: ILogger) {} // ILogger, not ConsoleLogger
     addStep(step: ISagaStep) {} // ISagaStep, not concrete class
   }
   ```

2. **Steps depend on service abstractions**
   ```typescript
   class ReserveInventoryStep {
     constructor(
       private inventoryService: IInventoryService // Interface, not implementation
     ) {}
   }
   ```

3. **Dependency injection at composition root**
   ```typescript
   // All dependencies injected from the top
   const saga = OrderSagaFactory.create(
     new Saga(logger),
     new ReserveInventoryStep(inventoryService),
     new ProcessPaymentStep(paymentService),
     new CreateShipmentStep(shippingService)
   );
   ```

## Benefits Achieved

### Testability
- Easy to test with mock implementations
- Each component can be tested in isolation
- 96%+ code coverage achieved

### Maintainability
- Clear separation of concerns
- Easy to understand what each class does
- Changes are localized

### Extensibility
- Easy to add new saga steps
- Easy to add new service implementations
- Easy to add new saga types

### Flexibility
- Services can be replaced without changing business logic
- Multiple saga configurations can coexist
- Easy to add features like logging, monitoring, etc.

## How to Add a New Saga Step

1. Create a new service interface (if needed)
2. Implement the service
3. Create a step class extending `BaseSagaStep`
4. Implement `doExecute` and `doCompensate`
5. Write tests
6. Add to saga chain

Example:
```typescript
// 1. Service interface
interface INotificationService {
  sendEmail(orderId: string): Promise<string>;
  cancelEmail(emailId: string): Promise<void>;
}

// 2. Service implementation
class NotificationService implements INotificationService {
  async sendEmail(orderId: string): Promise<string> {
    // Implementation
  }
  async cancelEmail(emailId: string): Promise<void> {
    // Implementation
  }
}

// 3 & 4. Step implementation
class SendNotificationStep extends BaseSagaStep<OrderContext, OrderContext> {
  constructor(private notificationService: INotificationService) {
    super('SendNotification');
  }

  protected async doExecute(context: OrderContext): Promise<OrderContext> {
    const emailId = await this.notificationService.sendEmail(context.orderId);
    context.emailId = emailId;
    return context;
  }

  protected async doCompensate(context: OrderContext): Promise<void> {
    if (context.emailId) {
      await this.notificationService.cancelEmail(context.emailId);
    }
  }
}

// Add to saga
saga.addStep(new SendNotificationStep(notificationService));
```

## Design Patterns Used

In addition to SOLID principles, this implementation uses:

1. **Template Method Pattern**: `BaseSagaStep`
2. **Strategy Pattern**: Interchangeable service implementations
3. **Factory Pattern**: `OrderSagaFactory`
4. **Chain of Responsibility**: Saga step execution
5. **Command Pattern**: Each step encapsulates an action
