export function formatViews(value) {
  const views = Number(value);
  if (!Number.isFinite(views) || views <= 0) return null;

  const formatted = new Intl.NumberFormat("id-ID", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(views);

  return `${formatted} x ditonton`;
}

export function formatPublishedAt(value) {
  if (!value) return null;

  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return null;

  const seconds = Math.round((timestamp - Date.now()) / 1000);
  const units = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];
  const relativeTime = new Intl.RelativeTimeFormat("id-ID", {
    numeric: "auto",
  });

  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return relativeTime.format(Math.round(seconds / unitSeconds), unit);
    }
  }

  return relativeTime.format(0, "second");
}
