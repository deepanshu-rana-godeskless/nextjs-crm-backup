/**
 * Types for the Guided Setup module
 */

export interface SetupStep {
    id: number;
    title: string;
    description: string;
    isCompleted: boolean;
    isRequired: boolean;
}

export interface SetupProgress {
    completedSteps: number;
    totalSteps: number;
    percentComplete: number;
}