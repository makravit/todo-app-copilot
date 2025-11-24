import { describe, it, expect } from 'vitest';
import { ok, err, Result } from '../../domain/Result';

describe('Result', () => {
  it('ok returns correct value', () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    expect(r.value).toBe(42);
    expect(r.error).toBeUndefined();
  });
  it('err returns correct error', () => {
    const e = { kind: 'TestError', message: 'fail' };
    const r = err(e);
    expect(r.ok).toBe(false);
    expect(r.value).toBeUndefined();
    expect(r.error).toBe(e);
  });
  it('Result type guards work', () => {
    const r: Result<number> = ok(1);
    if (r.ok) {
      expect(typeof r.value).toBe('number');
    } else {
      expect(r.error).toBeDefined();
    }
  });
});