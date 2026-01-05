import { ConsoleLogger } from '../ConsoleLogger';

describe('ConsoleLogger', () => {
  let logger: ConsoleLogger;
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;
  let consoleWarnSpy: jest.SpyInstance;

  beforeEach(() => {
    logger = new ConsoleLogger();
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('info', () => {
    it('should log info messages to console', () => {
      // Act
      logger.info('Test message', { data: 'value' });

      // Assert
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Test message', { data: 'value' });
    });

    it('should handle multiple arguments', () => {
      // Act
      logger.info('Message', 'arg1', 'arg2', 'arg3');

      // Assert
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Message', 'arg1', 'arg2', 'arg3');
    });
  });

  describe('error', () => {
    it('should log error messages to console', () => {
      // Act
      const error = new Error('Test error');
      logger.error('Error occurred', error);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error occurred', error);
    });
  });

  describe('warn', () => {
    it('should log warning messages to console', () => {
      // Act
      logger.warn('Warning message', { warning: 'data' });

      // Assert
      expect(consoleWarnSpy).toHaveBeenCalledWith('[WARN] Warning message', { warning: 'data' });
    });
  });
});
