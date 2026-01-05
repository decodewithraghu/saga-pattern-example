import { BaseSagaStep } from '../BaseSagaStep';
import { StepResult } from '../interfaces';

/**
 * Test implementation of BaseSagaStep
 */
class TestStep extends BaseSagaStep<string, string> {
  public shouldFail = false;
  public shouldCompensateFail = false;
  public executeCallCount = 0;
  public compensateCallCount = 0;

  constructor(name: string) {
    super(name);
  }

  protected async doExecute(context: string): Promise<string> {
    this.executeCallCount++;
    if (this.shouldFail) {
      throw new Error('Execution failed');
    }
    return `${context}-executed`;
  }

  protected async doCompensate(context: string): Promise<void> {
    this.compensateCallCount++;
    if (this.shouldCompensateFail) {
      throw new Error('Compensation failed');
    }
  }
}

describe('BaseSagaStep', () => {
  let step: TestStep;

  beforeEach(() => {
    step = new TestStep('TestStep');
  });

  describe('execute', () => {
    it('should return success result when execution succeeds', async () => {
      // Arrange
      const context = 'initial';

      // Act
      const result: StepResult<string> = await step.execute(context);

      // Assert
      expect(result.success).toBe(true);
      expect(result.data).toBe('initial-executed');
      expect(result.error).toBeUndefined();
      expect(step.executeCallCount).toBe(1);
    });

    it('should return failure result when execution throws error', async () => {
      // Arrange
      const context = 'initial';
      step.shouldFail = true;

      // Act
      const result: StepResult<string> = await step.execute(context);

      // Assert
      expect(result.success).toBe(false);
      expect(result.data).toBeUndefined();
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('Execution failed');
      expect(step.executeCallCount).toBe(1);
    });

    it('should handle non-Error exceptions', async () => {
      // Arrange
      class FailingStep extends BaseSagaStep<string, string> {
        constructor() {
          super('FailingStep');
        }
        
        protected async doExecute(context: string): Promise<string> {
          throw 'string error';
        }
        
        protected async doCompensate(context: string): Promise<void> {}
      }
      
      const failingStep = new FailingStep();

      // Act
      const result = await failingStep.execute('context');

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBeInstanceOf(Error);
      expect(result.error?.message).toBe('string error');
    });
  });

  describe('compensate', () => {
    it('should call doCompensate when compensation succeeds', async () => {
      // Arrange
      const context = 'initial';

      // Act
      await step.compensate(context);

      // Assert
      expect(step.compensateCallCount).toBe(1);
    });

    it('should not throw when compensation fails', async () => {
      // Arrange
      const context = 'initial';
      step.shouldCompensateFail = true;
      
      // Mock console.error to avoid noise in test output
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act & Assert
      await expect(step.compensate(context)).resolves.not.toThrow();
      expect(step.compensateCallCount).toBe(1);
      expect(consoleSpy).toHaveBeenCalled();
      
      // Cleanup
      consoleSpy.mockRestore();
    });
  });

  describe('name property', () => {
    it('should return the step name', () => {
      // Assert
      expect(step.name).toBe('TestStep');
    });
  });
});
