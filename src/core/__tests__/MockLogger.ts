import { ILogger } from '../interfaces';

/**
 * Mock logger for testing
 */
export class MockLogger implements ILogger {
  public logs: Array<{ level: string; message: string; args: any[] }> = [];

  info(message: string, ...args: any[]): void {
    this.logs.push({ level: 'info', message, args });
  }

  error(message: string, ...args: any[]): void {
    this.logs.push({ level: 'error', message, args });
  }

  warn(message: string, ...args: any[]): void {
    this.logs.push({ level: 'warn', message, args });
  }

  clear(): void {
    this.logs = [];
  }

  hasErrorLog(): boolean {
    return this.logs.some(log => log.level === 'error');
  }

  hasWarnLog(): boolean {
    return this.logs.some(log => log.level === 'warn');
  }
}
