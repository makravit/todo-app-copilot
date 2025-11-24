import { describe, it, expect } from 'vitest';
import { Task, isValidDueDate, normalizeTitle } from '../../domain/Task';

describe('Task', () => {
  it('creates a valid task object', () => {
    const t: Task = {
      id: '1',
      title: 'Test',
      priority: 2,
      dueDate: '2025-12-31',
      completed: false,
      completedAt: null
    };
    expect(t.id).toBe('1');
    expect(t.title).toBe('Test');
    expect(t.priority).toBe(2);
    expect(t.dueDate).toBe('2025-12-31');
    expect(t.completed).toBe(false);
    expect(t.completedAt).toBeNull();
  });
  it('can represent a completed task', () => {
    const t: Task = {
      id: '2',
      title: 'Done',
      priority: 1,
      dueDate: null,
      completed: true,
      completedAt: '2025-11-23T10:00:00.000Z'
    };
    expect(t.completed).toBe(true);
    expect(t.completedAt).toBe('2025-11-23T10:00:00.000Z');
  });

  describe('isValidDueDate', () => {
    it('validates correct YYYY-MM-DD dates', () => {
      expect(isValidDueDate('2025-12-31')).toBe(true);
      expect(isValidDueDate('2024-01-01')).toBe(true);
      expect(isValidDueDate('2024-02-29')).toBe(true); // leap year
    });

    it('rejects invalid format', () => {
      expect(isValidDueDate('2025/12/31')).toBe(false);
      expect(isValidDueDate('12-31-2025')).toBe(false);
      expect(isValidDueDate('25-12-31')).toBe(false);
      expect(isValidDueDate('invalid')).toBe(false);
      expect(isValidDueDate('')).toBe(false);
    });

    it('rejects invalid dates', () => {
      expect(isValidDueDate('2025-13-01')).toBe(false); // invalid month
      expect(isValidDueDate('2025-02-30')).toBe(false); // invalid day for February
      expect(isValidDueDate('2023-02-29')).toBe(false); // not a leap year
      expect(isValidDueDate('2025-04-31')).toBe(false); // April has 30 days
    });
  });

  describe('normalizeTitle', () => {
    it('trims whitespace', () => {
      expect(normalizeTitle('  hello world  ')).toBe('hello world');
      expect(normalizeTitle('\n\ttask title\n\t')).toBe('task title');
    });

    it('leaves normal text unchanged', () => {
      expect(normalizeTitle('normal title')).toBe('normal title');
      expect(normalizeTitle('Title with CAPS')).toBe('Title with CAPS');
    });

    it('handles empty and whitespace-only strings', () => {
      expect(normalizeTitle('')).toBe('');
      expect(normalizeTitle('   ')).toBe('');
      expect(normalizeTitle('\t\n')).toBe('');
    });
  });
});