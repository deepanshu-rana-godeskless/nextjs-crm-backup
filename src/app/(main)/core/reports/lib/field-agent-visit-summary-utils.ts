/**
 * Convert seconds to minutes with 2 decimal places
 * Example: 3746 seconds → 62.43 minutes
 *
 * @param seconds - The number of seconds
 * @returns Formatted string with minutes to 2 decimal places
 */
export function formatSecondsToMinutes(seconds: number): string {
  if (!seconds || seconds === 0) return "0.00";
  const minutes = seconds / 60;
  return minutes.toFixed(2);
}
