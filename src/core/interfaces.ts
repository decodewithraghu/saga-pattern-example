/**
 * Represents the result of a saga step execution
 * Following Single Responsibility Principle
 */
export interface StepResult<T = any> {
  success: boolean;
  data?: T;
  error?: Error;
}

/**
 * Interface for a saga step - follows Interface Segregation Principle
 * Each step must implement execute and compensate methods
 */
export interface ISagaStep<TInput = any, TOutput = any> {
  readonly name: string;
  execute(context: TInput): Promise<StepResult<TOutput>>;
  compensate(context: TInput): Promise<void>;
}

/**
 * Interface for saga execution - Dependency Inversion Principle
 * High-level modules depend on this abstraction
 */
export interface ISaga<TContext = any> {
  addStep(step: ISagaStep): ISaga<TContext>;
  execute(context: TContext): Promise<StepResult<TContext>>;
}

/**
 * Interface for logging - follows Interface Segregation Principle
 */
export interface ILogger {
  info(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
}
