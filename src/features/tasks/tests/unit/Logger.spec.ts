import { describe, it, expect } from 'vitest';
import { Logger, LogLevel } from '../../infra/Logger';

describe('Logger', () => {
  it('should log info, warn, error, debug at correct levels', () => {
    const logs: any[] = [];
    const origLog = console.log;
    const origInfo = console.info;
    const origWarn = console.warn;
    const origError = console.error;
    console.log = (e: any) => logs.push(['log', e]);
    console.info = (e: any) => logs.push(['info', e]);
    console.warn = (e: any) => logs.push(['warn', e]);
    console.error = (e: any) => logs.push(['error', e]);
    const logger = new Logger('debug');
    logger.debug('debug', { foo: 1 });
    logger.info('info', { bar: 2 });
    logger.warn('warn', { baz: 3 });
    logger.error('error', { qux: 4 });
    expect(logs.length).toBe(4);
    expect(logs[0][0]).toBe('log');
    expect(logs[1][0]).toBe('info');
    expect(logs[2][0]).toBe('warn');
    expect(logs[3][0]).toBe('error');
    console.log = origLog;
    console.info = origInfo;
    console.warn = origWarn;
    console.error = origError;
  });

  it('should skip debug/info if minLevel is warn', () => {
    const logs: any[] = [];
    const origLog = console.log;
    const origInfo = console.info;
    const origWarn = console.warn;
    const origError = console.error;
    console.log = (e: any) => logs.push(['log', e]);
    console.info = (e: any) => logs.push(['info', e]);
    console.warn = (e: any) => logs.push(['warn', e]);
    console.error = (e: any) => logs.push(['error', e]);
    const logger = new Logger('warn');
    logger.debug('debug', {});
    logger.info('info', {});
    logger.warn('warn', {});
    logger.error('error', {});
    expect(logs.length).toBe(2);
    expect(logs[0][0]).toBe('warn');
    expect(logs[1][0]).toBe('error');
    console.log = origLog;
    console.info = origInfo;
    console.warn = origWarn;
    console.error = origError;
  });

  it('should use correct console method for debug', () => {
    const logs: any[] = [];
    const origLog = console.log;
    console.log = (e: any) => logs.push(['log', e]);
    const logger = new Logger('debug');
    logger.debug('debug', { foo: 1 });
    expect(logs.length).toBe(1);
    expect(logs[0][0]).toBe('log');
    console.log = origLog;
  });
});
