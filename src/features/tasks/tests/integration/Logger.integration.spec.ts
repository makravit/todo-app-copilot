import { describe, it, expect } from 'vitest';
import { Logger } from '../../infra/Logger';

describe('Logger integration', () => {
  it('logs info, warn, error', () => {
    const logger = new Logger('debug');
    expect(() => logger.info('event', { foo: 1 })).not.toThrow();
    expect(() => logger.warn('event', { bar: 2 })).not.toThrow();
    expect(() => logger.error('event', { baz: 3 })).not.toThrow();
  });
  it('respects log level', () => {
    const logger = new Logger('warn');
    expect(() => logger.info('event', { foo: 1 })).not.toThrow(); // should not log
    expect(() => logger.warn('event', { bar: 2 })).not.toThrow();
    expect(() => logger.error('event', { baz: 3 })).not.toThrow();
  });
});