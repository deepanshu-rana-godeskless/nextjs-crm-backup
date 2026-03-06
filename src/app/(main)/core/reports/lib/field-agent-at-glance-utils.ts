// ============================================================================
// FIELD AGENT AT GLANCE UTILITIES
// ============================================================================

/**
 * Convert seconds to HH:MM format
 */
export function formatSecondsToHHMM(seconds: number): string {
  if (!seconds || seconds === 0) return "00:00";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}`;
}

/**
 * Get trend direction based on value
 * Returns 'up' for positive, 'down' for negative/zero, 'neutral' for unchanged
 */
export function getTrendDirection(
  value: number,
  threshold: number = 0
): "up" | "down" | "neutral" {
  if (value > threshold) return "up";
  if (value < threshold) return "down";
  return "neutral";
}

/**
 * Get trend color class based on direction
 */
export function getTrendColorClass(direction: "up" | "down" | "neutral"): string {
  switch (direction) {
    case "up":
      return "text-green-600 dark:text-green-400";
    case "down":
      return "text-red-600 dark:text-red-400";
    default:
      return "text-muted-foreground";
  }
}

/**
 * Format time metrics for display
 * If value is 0, return "—" 
 */
export function formatTimeMetric(seconds: number): string {
  if (!seconds || seconds === 0) return "—";
  return formatSecondsToHHMM(seconds);
}

/**
 * Format count metrics for display
 * If value is 0, return "0"
 */
export function formatCountMetric(count: number): string {
  return String(count || 0);
}
