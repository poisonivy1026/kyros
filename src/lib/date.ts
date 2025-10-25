const relativeTimeFormatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const dateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

const timeUnits: Array<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
  { unit: "day", ms: 86_400_000 },
  { unit: "hour", ms: 3_600_000 },
  { unit: "minute", ms: 60_000 },
  { unit: "second", ms: 1_000 },
];

export function toRelativeTime(input?: string | null): string {
  if (!input) return "never";
  const value = new Date(input);
  if (Number.isNaN(value.getTime())) return "unknown";

  const diff = value.getTime() - Date.now();

  for (const { unit, ms } of timeUnits) {
    const amount = diff / ms;
    if (Math.abs(amount) >= 1) {
      return relativeTimeFormatter.format(Math.round(amount), unit);
    }
  }

  return "just now";
}

export function formatDateTime(input?: string | null): string {
  if (!input) return "Never";
  const value = new Date(input);
  if (Number.isNaN(value.getTime())) return "Unknown";
  return dateTimeFormatter.format(value);
}
