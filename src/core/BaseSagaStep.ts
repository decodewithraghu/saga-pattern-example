import { ISagaStep, StepResult } from './interfaces';

/**
 * Abstract base class for saga steps
 * Follows Open/Closed Principle - open for extension, closed for modification
 * Implements Template Method pattern
 */
export abstract class BaseSagaStep<TInput = any, TOutput = any> implements ISagaStep<TInput, TOutput> {
  constructor(public readonly name: string) {}

  /**
   * Template method that handles error wrapping
   */
  async execute(context: TInput): Promise<StepResult<TOutput>> {
    try {
      const data = await this.doExecute(context);
      return { success: true, data };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error(String(error))
      };
    }
  }

  /**
   * Template method for compensation with error handling
   */
  async compensate(context: TInput): Promise<void> {
    try {
      await this.doCompensate(context);
    } catch (error) {
      // Log compensation errors but don't throw
      console.error(`Compensation failed for step ${this.name}:`, error);
    }
  }

  /**
   * Abstract methods to be implemented by concrete steps
   */
  protected abstract doExecute(context: TInput): Promise<TOutput>;
  protected abstract doCompensate(context: TInput): Promise<void>;
}
