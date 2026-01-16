type DateTimeConstraint = {
  /**
   * Minimum offset from "now" in minutes
   * e.g. 60 → at least 1 hour from now
   * e.g. 0 → immediate allowed
   */
  minOffsetMinutes?: number;

  /**
   * Minute step interval
   * e.g. 15 → 00, 15, 30, 45
   * e.g. 30 → 00, 30
   */
  minuteStep?: number;
};
export type { DateTimeConstraint };