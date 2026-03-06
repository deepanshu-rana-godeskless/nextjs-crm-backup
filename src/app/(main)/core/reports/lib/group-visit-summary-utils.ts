// ============================================================================
// HELPERS
// ============================================================================

export function parseCookieJSON<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
      const [name, value] = cookie.split("=");
      if (name === key) return JSON.parse(decodeURIComponent(value));
    }
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

export function formatSecondsToTime(seconds: number): string {
  if (!seconds || seconds === 0) return "0m";
  const minutes = seconds / 60;
  if (minutes < 60) return `${minutes.toFixed(2)}m`;
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return `${hours}h ${mins}m`;
}

export function formatTotalHours(seconds: number): string {
  if (!seconds || seconds === 0) return "0h";
  const minutes = seconds / 60;
  const hours = minutes / 60;
  return hours.toFixed(2) + "h";
}

