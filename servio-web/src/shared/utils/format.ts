const currency = import.meta.env.VITE_CURRENCY || "USD";
const locale = import.meta.env.VITE_LOCALE || "en-US";
export function money(value: number) {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(
      value,
    );
  }
}
export function dateTime(date?: string) {
  return date && !Number.isNaN(new Date(date).getTime())
    ? new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(date))
    : "Date unavailable";
}
export function shortId(id: string) {
  return `#${id.slice(-6).toUpperCase()}`;
}
