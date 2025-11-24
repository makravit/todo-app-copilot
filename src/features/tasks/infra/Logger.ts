export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  event: string;
  data?: unknown;
  timestamp: string;
}

export class Logger {
  constructor(private minLevel: LogLevel = 'info') {}
  private order: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
  private should(level: LogLevel) { return this.order[level] >= this.order[this.minLevel]; }
  log(level: LogLevel, event: string, data?: unknown) {
    if (!this.should(level)) return;
    const entry: LogEntry = { level, event, data, timestamp: new Date().toISOString() };
    // eslint-disable-next-line no-console
    console[level === 'debug' ? 'log' : level](entry);
  }
  debug(event: string, data?: unknown) { this.log('debug', event, data); }
  info(event: string, data?: unknown) { this.log('info', event, data); }
  warn(event: string, data?: unknown) { this.log('warn', event, data); }
  error(event: string, data?: unknown) { this.log('error', event, data); }
}
