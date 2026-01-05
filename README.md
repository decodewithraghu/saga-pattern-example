# Saga Pattern with SOLID Principles - TDD Example

This project demonstrates the **Saga Pattern** implementation in Node.js following **SOLID principles** and built using **Test-Driven Development (TDD)**.

## What is the Saga Pattern?

The Saga pattern is a design pattern for managing distributed transactions and maintaining data consistency across microservices. Instead of using traditional ACID transactions, Sagas use a sequence of local transactions, each with a compensating transaction to undo changes if something goes wrong.

## SOLID Principles Applied

- **S**ingle Responsibility Principle: Each class has one clear responsibility
- **O**pen/Closed Principle: Classes are open for extension but closed for modification
- **L**iskov Substitution Principle: Interfaces can be substituted with their implementations
- **I**nterface Segregation Principle: Small, focused interfaces
- **D**ependency Inversion Principle: Depend on abstractions, not concretions

## Project Structure

```
saga-pattern/
├── docs/                          # Documentation
│   ├── SOLID_PRINCIPLES.md       # SOLID principles guide
│   ├── PROJECT_STRUCTURE.md      # Architecture details
│   ├── VISUAL_GUIDE.md           # Visual diagrams
│   ├── SUMMARY.md                # Project summary
│   └── CHECKLIST.md              # Implementation checklist
├── src/                          # Source code
│   ├── core/                     # Core saga framework
│   ├── sagas/                    # Saga step implementations
│   ├── services/                 # Business services
│   └── index.ts                  # Demo application
├── .gitignore
├── jest.config.js
├── package.json
├── tsconfig.json
└── README.md
```
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run tests to verify everything works
npm test

# 3. Run the demo application
npm run dev
```

## Commands

```bash
# Testing
npm test                 # Run all tests with coverage
npm run test:watch       # Run tests in watch mode (great for TDD)

# Running
npm run dev             # Run demo with ts-node
npm run build           # Compile TypeScript to JavaScript
npm start               # Run compiled JavaScript
```

## Example Use Case: Order Processing Saga

The example demonstrates an order processing saga with the following steps:
1. Reserve inventory
2. Process payment
3. Create shipment

If any step fails, compensating transactions are executed in reverse order to maintain consistency.

## Documentation

- **[README.md](README.md)** - This file, project overview and quick start
- **[SOLID_PRINCIPLES.md](docs/SOLID_PRINCIPLES.md)** - Detailed explanation of SOLID principles implementation
- **[PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)** - Project organization and architecture
- **[VISUAL_GUIDE.md](docs/VISUAL_GUIDE.md)** - Visual diagrams and flow charts
- **[SUMMARY.md](docs/SUMMARY.md)** - Complete project summary
- **[CHECKLIST.md](docs/CHECKLIST.md)** - Implementation verification checklist

## Test Results

✅ **53 tests passing** with **96%+ code coverage**

```
Test Suites: 10 passed, 10 total
Tests:       53 passed, 53 total
Coverage:    96.46% statements, 92.3% branches, 100% functions
```

## Features

- ✅ Complete Saga pattern implementation
- ✅ All SOLID principles demonstrated
- ✅ TDD approach with high test coverage
- ✅ TypeScript with strict type checking
- ✅ Comprehensive error handling
- ✅ Automatic compensation on failure
- ✅ Extensible architecture
- ✅ Production-ready code quality
