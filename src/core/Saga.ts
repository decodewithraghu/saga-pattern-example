import { ISaga, ISagaStep, ILogger, StepResult } from './interfaces';

/**
 * Concrete implementation of Saga orchestrator
 * Follows Single Responsibility Principle - only orchestrates saga execution
 * Follows Dependency Inversion Principle - depends on ILogger abstraction
 */
export class Saga<TContext = any> implements ISaga<TContext> {
  private steps: ISagaStep[] = [];
  
  constructor(private readonly logger: ILogger) {}

  /**
   * Fluent interface for adding steps
   * Returns this for method chaining
   */
  addStep(step: ISagaStep): ISaga<TContext> {
    this.steps.push(step);
    return this;
  }

  /**
   * Executes all steps in order
   * If any step fails, executes compensation in reverse order
   */
  async execute(context: TContext): Promise<StepResult<TContext>> {
    const executedSteps: ISagaStep[] = [];

    this.logger.info('Starting saga execution');

    for (const step of this.steps) {
      this.logger.info(`Executing step: ${step.name}`);
      
      const result = await step.execute(context);

      if (!result.success) {
        this.logger.error(`Step ${step.name} failed:`, result.error);
        await this.compensate(executedSteps, context);
        return {
          success: false,
          error: result.error || new Error(`Step ${step.name} failed`)
        };
      }

      this.logger.info(`Step ${step.name} completed successfully`);
      executedSteps.push(step);
    }

    this.logger.info('Saga completed successfully');
    return { success: true, data: context };
  }

  /**
   * Executes compensation for all executed steps in reverse order
   */
  private async compensate(steps: ISagaStep[], context: TContext): Promise<void> {
    this.logger.warn('Starting compensation');

    // Compensate in reverse order
    for (const step of steps.reverse()) {
      this.logger.warn(`Compensating step: ${step.name}`);
      await step.compensate(context);
    }

    this.logger.warn('Compensation completed');
  }
}
