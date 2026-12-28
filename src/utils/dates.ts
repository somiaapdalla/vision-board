export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getLastNDates(days: number, from: Date = new Date()): string[] {
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(from.getFullYear(), from.getMonth(), from.getDate() - i);
    result.push(toLocalDateKey(dt));
  }
  return result;
}

export function formatShortDate(dateKey: string): string {
  if (!dateKey) return '';
  const dt = parseLocalDate(dateKey);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDayMonth(dateKey: string): string {
  if (!dateKey) return '';
  const dt = parseLocalDate(dateKey);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(dateKey: string): string {
  if (!dateKey) return '';
  const dt = parseLocalDate(dateKey);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getWeekdayShort(dateKey: string): string {
  const dt = parseLocalDate(dateKey);
  return dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1);
}

export function getDayNumber(dateKey: string): number {
  return parseLocalDate(dateKey).getDate();
}

export function getMonthLabel(monthIndex: number): string {
  return new Date(2027, monthIndex, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function computeStreak(completedDates: Set<string>, upToDateKey: string = toLocalDateKey()): number {
  let streak = 0;
  const start = parseLocalDate(upToDateKey);

  // Allow streak to continue if today isn't completed yet but yesterday was
  let offset = 0;
  if (!completedDates.has(upToDateKey)) {
    const yesterday = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1);
    if (completedDates.has(toLocalDateKey(yesterday))) {
      offset = 1;
    } else {
      return 0;
    }
  }

  for (let i = offset; i < 365; i++) {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() - i);
    if (completedDates.has(toLocalDateKey(dt))) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
