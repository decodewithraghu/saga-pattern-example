import { ILogger } from './interfaces';

/**
 * Simple console logger implementation
 * Follows Single Responsibility Principle and Liskov Substitution Principle
 */
export class ConsoleLogger implements ILogger {
  info(message: string, ...args: any[]): void {
    console.log(`[INFO] ${message}`, ...args);
  }

  error(message: string, ...args: any[]): void {
    console.error(`[ERROR] ${message}`, ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(`[WARN] ${message}`, ...args);
  }
}
