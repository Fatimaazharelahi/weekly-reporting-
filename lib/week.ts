// ISO 8601 week helpers. Week strings look like "2026-W35".

const WEEK_STRING_RE = /^(\d{4})-W(\d{2})$/;

export function isValidWeekString(value: string): boolean {
  const match = WEEK_STRING_RE.exec(value);
  if (!match) return false;
  const week = Number(match[2]);
  return week >= 1 && week <= 53;
}

export function isoWeekStringFromDate(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

// Monday 00:00 UTC of the given ISO week.
export function weekStartDate(weekString: string): Date {
  const match = WEEK_STRING_RE.exec(weekString);
  if (!match) throw new Error(`Invalid week string: ${weekString}`);
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4DayNum = jan4.getUTCDay() || 7;
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setUTCDate(jan4.getUTCDate() - jan4DayNum + 1);
  const result = new Date(mondayOfWeek1);
  result.setUTCDate(mondayOfWeek1.getUTCDate() + (week - 1) * 7);
  return result;
}

export function weekEndDate(weekString: string): Date {
  const start = weekStartDate(weekString);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return end;
}

export function weekStartDateISO(weekString: string): string {
  return weekStartDate(weekString).toISOString().slice(0, 10);
}

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function weekRangeLabel(weekString: string): string {
  const start = weekStartDate(weekString);
  const end = weekEndDate(weekString);
  const startLabel = `${MONTH_LABELS[start.getUTCMonth()]} ${start.getUTCDate()}`;
  const endLabel = `${MONTH_LABELS[end.getUTCMonth()]} ${end.getUTCDate()}`;
  return `${startLabel} – ${endLabel}, ${end.getUTCFullYear()}`;
}
