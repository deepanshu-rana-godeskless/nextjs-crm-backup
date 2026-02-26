/**
 * Types for the Guided Setup module
 */

export type StepStatus = "locked" | "available" | "active" | "completed" | "skipped";

export interface SetupStep {
  id: number;
  key: string;
  status: StepStatus;
  videoSrc?: string | null;
}

export interface SetupProgress {
  completedSteps: number;
  totalSteps: number;
  percentComplete: number;
}

export interface StepCompletionData {
  stepId: number;
  completedAt: string;
  data?: Record<string, any>;
}