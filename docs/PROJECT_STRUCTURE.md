# Project Structure

```
saga-pattern/
│
├── src/
│   ├── core/                          # Core saga framework
│   │   ├── __tests__/
│   │   │   ├── BaseSagaStep.test.ts   # Unit tests for base step
│   │   │   ├── Saga.test.ts           # Unit tests for saga orchestrator
│   │   │   ├── ConsoleLogger.test.ts  # Unit tests for logger
│   │   │   └── MockLogger.ts          # Mock logger for testing
│   │   ├── interfaces.ts              # Core interfaces (ISaga, ISagaStep, ILogger)
│   │   ├── BaseSagaStep.ts            # Abstract base class for steps
│   │   ├── Saga.ts                    # Saga orchestrator implementation
│   │   ├── ConsoleLogger.ts           # Console logger implementation
│   │   └── index.ts                   # Core module exports
│   │
│   ├── services/                      # Business services
│   │   ├── __tests__/
│   │   │   ├── InventoryService.test.ts   # Unit tests
│   │   │   ├── PaymentService.test.ts     # Unit tests
│   │   │   ├── ShippingService.test.ts    # Unit tests
│   │   │   ├── MockInventoryService.ts    # Mock for testing
│   │   │   ├── MockPaymentService.ts      # Mock for testing
│   │   │   └── MockShippingService.ts     # Mock for testing
│   │   ├── interfaces.ts              # Service interfaces
│   │   ├── InventoryService.ts        # Inventory service implementation
│   │   ├── PaymentService.ts          # Payment service implementation
│   │   ├── ShippingService.ts         # Shipping service implementation
│   │   └── index.ts                   # Services module exports
│   │
│   ├── sagas/                         # Saga step implementations
│   │   ├── __tests__/
│   │   │   ├── ReserveInventoryStep.test.ts   # Unit tests
│   │   │   ├── ProcessPaymentStep.test.ts     # Unit tests
│   │   │   └── CreateShipmentStep.test.ts     # Unit tests
│   │   ├── ReserveInventoryStep.ts    # Inventory reservation step
│   │   ├── ProcessPaymentStep.ts      # Payment processing step
│   │   ├── CreateShipmentStep.ts      # Shipment creation step
│   │   ├── OrderSagaFactory.ts        # Factory for order saga
│   │   └── index.ts                   # Sagas module exports
│   │
│   ├── __tests__/
│   │   └── order-saga.integration.test.ts  # Integration tests
│   │
│   └── index.ts                       # Demo application entry point
│
├── .gitignore                         # Git ignore rules
├── jest.config.js                     # Jest test configuration
├── package.json                       # NPM dependencies and scripts
├── tsconfig.json                      # TypeScript configuration
├── README.md                          # Project overview
├── SOLID_PRINCIPLES.md                # SOLID principles documentation
└── TDD_GUIDE.md                       # TDD methodology guide

```

## Module Dependencies

```
┌─────────────────────────────────────────────────┐
│                   index.ts                      │
│              (Demo Application)                 │
└────────────────────┬────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌──────────────┐          ┌──────────────┐
│    sagas/    │          │  services/   │
│  (Steps)     │◄─────────┤ (Business)   │
└──────┬───────┘          └──────────────┘
       │
       ▼
┌──────────────┐
│    core/     │
│ (Framework)  │
└──────────────┘
```

## Key Files and Their Responsibilities

### Core Framework (`src/core/`)

| File | Responsibility | SOLID Principle |
|------|----------------|-----------------|
| `interfaces.ts` | Define contracts | DIP, ISP |
| `BaseSagaStep.ts` | Step template | SRP, OCP |
| `Saga.ts` | Orchestrate execution | SRP, DIP |
| `ConsoleLogger.ts` | Logging implementation | SRP, LSP |

### Services (`src/services/`)

| File | Responsibility | SOLID Principle |
|------|----------------|-----------------|
| `interfaces.ts` | Service contracts | DIP, ISP |
| `InventoryService.ts` | Manage inventory | SRP |
| `PaymentService.ts` | Process payments | SRP |
| `ShippingService.ts` | Handle shipping | SRP |

### Sagas (`src/sagas/`)

| File | Responsibility | SOLID Principle |
|------|----------------|-----------------|
| `ReserveInventoryStep.ts` | Reserve inventory | SRP, DIP |
| `ProcessPaymentStep.ts` | Process payment | SRP, DIP |
| `CreateShipmentStep.ts` | Create shipment | SRP, DIP |
| `OrderSagaFactory.ts` | Build order saga | SRP |

## Test Organization

### Unit Tests
- Located in `__tests__` directories
- Test individual classes in isolation
- Use mocks for dependencies
- Fast execution (< 1s per test)

### Integration Tests
- Located in `src/__tests__/`
- Test multiple components together
- Verify end-to-end scenarios
- Test compensation flows

## Running the Project

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run demo application
npm run dev

# Build for production
npm run build

# Run built application
npm start
```

## Coverage Report

```
--------------------------|---------|----------|---------|---------|---
File                      | % Stmts | % Branch | % Funcs | % Lines |
--------------------------|---------|----------|---------|---------|---
All files                 |   96.46 |     92.3 |     100 |   96.36 |
 core                     |     100 |       80 |     100 |     100 |
 sagas                    |     100 |      100 |     100 |     100 |
 services                 |      90 |      100 |     100 |   89.18 |
--------------------------|---------|----------|---------|---------|---
```

## Test Statistics

- **Total Test Suites**: 10
- **Total Tests**: 53
- **Test Execution Time**: ~5 seconds
- **All Tests**: ✅ Passing

## Documentation

| Document | Purpose |
|----------|---------|
| [README.md](README.md) | Project overview and quick start |
| [SOLID_PRINCIPLES.md](SOLID_PRINCIPLES.md) | SOLID principles implementation guide |
| [TDD_GUIDE.md](TDD_GUIDE.md) | Test-Driven Development methodology |
| [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | This file - project organization |

## Design Patterns

1. **Saga Pattern**: Distributed transaction management
2. **Template Method**: `BaseSagaStep`
3. **Strategy Pattern**: Interchangeable services
4. **Factory Pattern**: `OrderSagaFactory`
5. **Chain of Responsibility**: Step execution
6. **Dependency Injection**: Throughout the codebase

## Key Features

✅ **Saga Pattern Implementation**
- Coordinated distributed transactions
- Automatic compensation on failure
- Extensible step architecture

✅ **SOLID Principles**
- Single Responsibility: Each class has one job
- Open/Closed: Extend without modification
- Liskov Substitution: Interfaces are interchangeable
- Interface Segregation: Small, focused interfaces
- Dependency Inversion: Depend on abstractions

✅ **Test-Driven Development**
- 96%+ code coverage
- Comprehensive unit tests
- Integration tests
- Fast test execution

✅ **Type Safety**
- Full TypeScript implementation
- Strict type checking
- Compile-time error detection

✅ **Production Ready**
- Error handling
- Logging
- Compensation logic
- Extensible architecture
