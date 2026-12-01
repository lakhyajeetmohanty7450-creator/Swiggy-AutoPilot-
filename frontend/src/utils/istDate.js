const IST_TZ = 'Asia/Kolkata';

const WEEKDAY_MAP = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getTodayIstDateStr(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = {};
  for (const p of formatter.formatToParts(now)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function addDaysToDateStr(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getWeekdayFromDateStr(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function getSundayOfWeek(dateStr) {
  const weekday = getWeekdayFromDateStr(dateStr);
  return addDaysToDateStr(dateStr, -weekday);
}

export function getDayNumber(dateStr) {
  return Number(dateStr.split('-')[2]);
}

export function formatWeekRangeLabel(weekDates) {
  if (!weekDates || weekDates.length === 0) return '';
  const first = weekDates[0];
  const last = weekDates[weekDates.length - 1];
  const [y1, m1] = first.split('-').map(Number);
  const [y2, m2] = last.split('-').map(Number);

  const fmtMonth = (y, m) =>
    new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, 1))
    );
  const fmtShort = (y, m) =>
    new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(
      new Date(Date.UTC(y, m - 1, 1))
    );

  if (y1 === y2 && m1 === m2) {
    return `${fmtMonth(y1, m1)} ${y1}`;
  }
  if (y1 === y2) {
    return `${fmtShort(y1, m1)} – ${fmtShort(y2, m2)} ${y1}`;
  }
  return `${fmtShort(y1, m1)} ${y1} – ${fmtShort(y2, m2)} ${y2}`;
}

export function formatReadableDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export { WEEKDAY_MAP };
