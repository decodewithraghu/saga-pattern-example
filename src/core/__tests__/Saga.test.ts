import { Saga } from '../Saga';
import { ISagaStep, StepResult } from '../interfaces';
import { MockLogger } from './MockLogger';

/**
 * Mock step for testing
 */
class MockStep implements ISagaStep {
  public executeCallCount = 0;
  public compensateCallCount = 0;
  public shouldFail = false;

  constructor(
    public readonly name: string,
    private returnData?: any
  ) {}

  async execute(context: any): Promise<StepResult> {
    this.executeCallCount++;
    if (this.shouldFail) {
      return {
        success: false,
        error: new Error(`${this.name} failed`)
      };
    }
    return {
      success: true,
      data: this.returnData || context
    };
  }

  async compensate(context: any): Promise<void> {
    this.compensateCallCount++;
  }
}

describe('Saga', () => {
  let logger: MockLogger;
  let saga: Saga;

  beforeEach(() => {
    logger = new MockLogger();
    saga = new Saga(logger);
  });

  describe('addStep', () => {
    it('should add a step and return the saga instance for chaining', () => {
      // Arrange
      const step = new MockStep('Step1');

      // Act
      const result = saga.addStep(step);

      // Assert
      expect(result).toBe(saga);
    });

    it('should allow adding multiple steps via chaining', () => {
      // Arrange
      const step1 = new MockStep('Step1');
      const step2 = new MockStep('Step2');

      // Act
      const result = saga.addStep(step1).addStep(step2);

      // Assert
      expect(result).toBe(saga);
    });
  });

  describe('execute', () => {
    it('should execute all steps in order when all succeed', async () => {
      // Arrange
      const step1 = new MockStep('Step1');
      const step2 = new MockStep('Step2');
      const step3 = new MockStep('Step3');
      
      saga.addStep(step1).addStep(step2).addStep(step3);
      const context = { orderId: '123' };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(step1.executeCallCount).toBe(1);
      expect(step2.executeCallCount).toBe(1);
      expect(step3.executeCallCount).toBe(1);
      expect(step1.compensateCallCount).toBe(0);
      expect(step2.compensateCallCount).toBe(0);
      expect(step3.compensateCallCount).toBe(0);
    });

    it('should compensate executed steps in reverse order when a step fails', async () => {
      // Arrange
      const step1 = new MockStep('Step1');
      const step2 = new MockStep('Step2');
      const step3 = new MockStep('Step3');
      
      step2.shouldFail = true;
      
      saga.addStep(step1).addStep(step2).addStep(step3);
      const context = { orderId: '123' };

      // Act
      const result = await saga.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Step2 failed');
      
      // Step1 executed, Step2 executed (failed), Step3 not executed
      expect(step1.executeCallCount).toBe(1);
      expect(step2.executeCallCount).toBe(1);
      expect(step3.executeCallCount).toBe(0);
      
      // Only Step1 should be compensated (in reverse order)
      expect(step1.compensateCallCount).toBe(1);
      expect(step2.compensateCallCount).toBe(0);
      expect(step3.compensateCallCount).toBe(0);
    });

    it('should log execution progress', async () => {
      // Arrange
      const step1 = new MockStep('Step1');
      saga.addStep(step1);

      // Act
      await saga.execute({ orderId: '123' });

      // Assert
      expect(logger.logs.length).toBeGreaterThan(0);
      expect(logger.logs.some(log => log.message.includes('Starting saga'))).toBe(true);
      expect(logger.logs.some(log => log.message.includes('Executing step'))).toBe(true);
      expect(logger.logs.some(log => log.message.includes('completed successfully'))).toBe(true);
    });

    it('should log compensation when steps fail', async () => {
      // Arrange
      const step1 = new MockStep('Step1');
      const step2 = new MockStep('Step2');
      step2.shouldFail = true;
      
      saga.addStep(step1).addStep(step2);

      // Act
      await saga.execute({ orderId: '123' });

      // Assert
      expect(logger.hasErrorLog()).toBe(true);
      expect(logger.hasWarnLog()).toBe(true);
      expect(logger.logs.some(log => log.message.includes('Starting compensation'))).toBe(true);
    });

    it('should handle empty saga gracefully', async () => {
      // Act
      const result = await saga.execute({ orderId: '123' });

      // Assert
      expect(result.success).toBe(true);
      expect(logger.logs.some(log => log.message.includes('Starting saga'))).toBe(true);
      expect(logger.logs.some(log => log.message.includes('completed successfully'))).toBe(true);
    });

    it('should compensate multiple steps in correct reverse order', async () => {
      // Arrange
      const compensationOrder: string[] = [];
      
      class OrderTrackingStep extends MockStep {
        async compensate(context: any): Promise<void> {
          compensationOrder.push(this.name);
          await super.compensate(context);
        }
      }
      
      const step1 = new OrderTrackingStep('Step1');
      const step2 = new OrderTrackingStep('Step2');
      const step3 = new OrderTrackingStep('Step3');
      const step4 = new OrderTrackingStep('Step4');
      
      step4.shouldFail = true;
      
      saga.addStep(step1).addStep(step2).addStep(step3).addStep(step4);

      // Act
      await saga.execute({ orderId: '123' });

      // Assert
      expect(compensationOrder).toEqual(['Step3', 'Step2', 'Step1']);
    });
  });
});
