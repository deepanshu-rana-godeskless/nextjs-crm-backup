"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { GUIDED_SETUP_STEPS } from "../lib/guided-setup-steps";
import type { StepStatus, StepCompletionData } from "../types/guided-setup";

interface GuidedSetupState {
  // Current active step index
  currentStep: number;
  // Per-step status map: stepId -> status
  stepStatuses: Record<number, StepStatus>;
  // Completion data per step
  completionData: Record<number, StepCompletionData>;
  // Whether the setup has been started
  hasStarted: boolean;
  // Whether setup is fully complete
  isComplete: boolean;

  // Actions
  startSetup: () => void;
  goToStep: (stepId: number) => void;
  completeStep: (stepId: number, data?: Record<string, any>) => void;
  skipStep: (stepId: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  resetSetup: () => void;

  // Computed helpers
  getStepStatus: (stepId: number) => StepStatus;
  getProgress: () => { completed: number; total: number; percent: number };
  canNavigateToStep: (stepId: number) => boolean;
}

function buildInitialStatuses(): Record<number, StepStatus> {
  const statuses: Record<number, StepStatus> = {};
  GUIDED_SETUP_STEPS.forEach((step, index) => {
    if (index === 0) {
      statuses[step.id] = "active";
    } else {
      statuses[step.id] = "locked";
    }
  });
  return statuses;
}

export const useGuidedSetupStore = create<GuidedSetupState>()(
  persist(
    (set, get) => ({
      currentStep: 0,
      stepStatuses: buildInitialStatuses(),
      completionData: {},
      hasStarted: false,
      isComplete: false,

      startSetup: () => {
        set({
          hasStarted: true,
          currentStep: 0,
          stepStatuses: {
            ...buildInitialStatuses(),
            0: "active",
          },
        });
      },

      goToStep: (stepId: number) => {
        const state = get();
        if (!state.canNavigateToStep(stepId)) return;

        const newStatuses = { ...state.stepStatuses };
        // Mark current step back to completed/available (if it was active)
        const currentStatus = newStatuses[state.currentStep];
        if (currentStatus === "active") {
          // If it was completed before, keep completed; otherwise mark available
          const wasCompleted = !!state.completionData[state.currentStep];
          newStatuses[state.currentStep] = wasCompleted ? "completed" : "available";
        }
        // Mark target step as active
        newStatuses[stepId] = "active";

        set({
          currentStep: stepId,
          stepStatuses: newStatuses,
        });
      },

      completeStep: (stepId: number, data?: Record<string, any>) => {
        const state = get();
        const newStatuses = { ...state.stepStatuses };
        const newCompletionData = { ...state.completionData };

        newStatuses[stepId] = "completed";
        newCompletionData[stepId] = {
          stepId,
          completedAt: new Date().toISOString(),
          data,
        };

        // Unlock the next step if it exists and is locked
        const nextStepDef = GUIDED_SETUP_STEPS.find((s) => s.id === stepId + 1);
        if (nextStepDef && newStatuses[nextStepDef.id] === "locked") {
          newStatuses[nextStepDef.id] = "available";
        }

        // Check if ALL steps are done (completed or skipped)
        const allDone = GUIDED_SETUP_STEPS.every(
          (s) => newStatuses[s.id] === "completed" || newStatuses[s.id] === "skipped"
        );

        set({
          stepStatuses: newStatuses,
          completionData: newCompletionData,
          isComplete: allDone,
        });
      },

      skipStep: (stepId: number) => {
        const state = get();
        const step = GUIDED_SETUP_STEPS.find((s) => s.id === stepId);
        if (!step || step.isRequired) return; // Can't skip required steps

        const newStatuses = { ...state.stepStatuses };
        newStatuses[stepId] = "skipped";

        // Unlock next
        const nextStepDef = GUIDED_SETUP_STEPS.find((s) => s.id === stepId + 1);
        if (nextStepDef && newStatuses[nextStepDef.id] === "locked") {
          newStatuses[nextStepDef.id] = "available";
        }

        // Check if all required steps are now complete
        const allDone = GUIDED_SETUP_STEPS.every(
          (s) => newStatuses[s.id] === "completed" || newStatuses[s.id] === "skipped"
        );

        set({ stepStatuses: newStatuses, isComplete: allDone });
      },

      nextStep: () => {
        const state = get();
        const currentIdx = GUIDED_SETUP_STEPS.findIndex((s) => s.id === state.currentStep);
        if (currentIdx < GUIDED_SETUP_STEPS.length - 1) {
          const nextStepId = GUIDED_SETUP_STEPS[currentIdx + 1].id;

          const newStatuses = { ...state.stepStatuses };
          // Keep current step status (completed/skipped stays)
          if (newStatuses[state.currentStep] === "active") {
            const wasCompleted = !!state.completionData[state.currentStep];
            newStatuses[state.currentStep] = wasCompleted ? "completed" : "available";
          }
          // Unlock and activate next
          if (newStatuses[nextStepId] === "locked") {
            newStatuses[nextStepId] = "available";
          }
          newStatuses[nextStepId] = "active";

          set({
            currentStep: nextStepId,
            stepStatuses: newStatuses,
          });
        }
      },

      prevStep: () => {
        const state = get();
        const currentIdx = GUIDED_SETUP_STEPS.findIndex((s) => s.id === state.currentStep);
        if (currentIdx > 0) {
          const prevStepId = GUIDED_SETUP_STEPS[currentIdx - 1].id;

          const newStatuses = { ...state.stepStatuses };
          if (newStatuses[state.currentStep] === "active") {
            const wasCompleted = !!state.completionData[state.currentStep];
            newStatuses[state.currentStep] = wasCompleted ? "completed" : "available";
          }
          newStatuses[prevStepId] = "active";

          set({
            currentStep: prevStepId,
            stepStatuses: newStatuses,
          });
        }
      },

      resetSetup: () => {
        set({
          currentStep: 0,
          stepStatuses: buildInitialStatuses(),
          completionData: {},
          hasStarted: false,
          isComplete: false,
        });
      },

      getStepStatus: (stepId: number) => {
        return get().stepStatuses[stepId] || "locked";
      },

      getProgress: () => {
        const state = get();
        const actionable = GUIDED_SETUP_STEPS.filter((s) => s.id > 0);
        const completed = actionable.filter(
          (s) => state.stepStatuses[s.id] === "completed" || state.stepStatuses[s.id] === "skipped"
        ).length;
        const total = actionable.length;
        return {
          completed,
          total,
          percent: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      },

      canNavigateToStep: (stepId: number) => {
        const state = get();
        const status = state.stepStatuses[stepId];
        return status !== "locked";
      },
    }),
    {
      name: "guided-setup-state",
      partialize: (state) => ({
        currentStep: state.currentStep,
        stepStatuses: state.stepStatuses,
        completionData: state.completionData,
        hasStarted: state.hasStarted,
        isComplete: state.isComplete,
      }),
    }
  )
);
