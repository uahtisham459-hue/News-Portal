const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export function formatRelative(iso: string | null, now: number = Date.now()): string {
  if (!iso) return "Recently";
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return "Recently";

  const diff = now - time;
  const abs = Math.abs(diff);

  if (abs < MINUTE) return "Just now";
  if (abs < HOUR) {
    const mins = Math.floor(abs / MINUTE);
    return diff >= 0 ? `${mins}m ago` : `in ${mins}m`;
  }
  if (abs < DAY) {
    const hours = Math.floor(abs / HOUR);
    return diff >= 0 ? `${hours}h ago` : `in ${hours}h`;
  }
  if (abs < 7 * DAY) {
    const days = Math.floor(abs / DAY);
    return diff >= 0 ? `${days}d ago` : `in ${days}d`;
  }

  const date = new Date(time);
  const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const day = date.getUTCDate();
  const sameYear = date.getUTCFullYear() === new Date(now).getUTCFullYear();
  return sameYear ? `${month} ${day}` : `${month} ${day}, ${date.getUTCFullYear()}`;
}

export function formatFullDate(iso: string): string {
  const time = Date.parse(iso);
  if (!Number.isFinite(time)) return iso;
  const formatted = new Date(time).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return `${formatted} UTC`;
}

export function formatClock(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
}

export function formatToday(now: number = Date.now()): string {
  return new Date(now).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatYear(now: number = Date.now()): number {
  return new Date(now).getUTCFullYear();
}

export function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}
