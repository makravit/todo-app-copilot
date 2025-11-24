export type Priority = 1 | 2 | 3; // High=1, Medium=2, Low=3

export interface Task {
  id: string;
  title: string;
  priority: Priority; // 1|2|3
  dueDate?: string | null; // ISO date YYYY-MM-DD
  completed: boolean;
  completedAt?: string | null; // ISO datetime
}

export function isValidDueDate(d: string): boolean {
  // Basic YYYY-MM-DD validation and date existence
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const date = new Date(d + 'T00:00:00Z');
  return !isNaN(date.getTime()) && date.toISOString().startsWith(d);
}

export function normalizeTitle(title: string): string {
  return title.trim();
}
