"use client";

import { useGuidedSetupStore } from "../../hooks/use-guided-setup";
import { GUIDED_SETUP_STEPS } from "../../lib/guided-setup-steps";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, SkipForward } from "lucide-react";

// Step components
import { StepIntro } from "./step-intro";
import { StepInventoryType } from "./step-inventory-type";
import { StepProductCatalog } from "./step-product-catalog";
import { StepInventoryItem } from "./step-inventory-item";
import { StepResourceType } from "./step-resource-type";
import { StepResources } from "./step-resources";
import { StepFieldAgents } from "./step-field-agents";
import { StepWarehouseManagers } from "./step-warehouse-managers";
import { StepResourceInventory } from "./step-resource-inventory";
import { StepDeployAssets } from "./step-deploy-assets";
import { StepStockVsAssets } from "./step-stock-vs-assets";

interface StepContentPanelProps {
  onRefetchData?: () => void;
}

function StepRenderer({ stepId, onComplete, onRefetchData }: { stepId: number; onComplete: () => void; onRefetchData?: () => void }) {
  switch (stepId) {
    case 0:
      return <StepIntro onComplete={onComplete} />;
    case 1:
      return <StepInventoryType onComplete={onComplete} />;
    case 2:
      return <StepProductCatalog onComplete={onComplete} />;
    case 3:
      return <StepInventoryItem onComplete={onComplete} />;
    case 4:
      return <StepResourceType onComplete={onComplete} />;
    case 5:
      return <StepResources onComplete={onComplete} />;
    case 6:
      return <StepFieldAgents onComplete={onComplete} />;
    case 7:
      return <StepWarehouseManagers onComplete={onComplete} />;
    case 8:
      return <StepResourceInventory onComplete={onComplete} />;
    case 9:
      return <StepDeployAssets onComplete={onComplete} />;
    case 10:
      return <StepStockVsAssets onComplete={onComplete} />;
    default:
      return <div className="text-muted-foreground text-center py-20">Unknown step</div>;
  }
}

export function StepContentPanel({ onRefetchData }: StepContentPanelProps) {
  const { currentStep, nextStep, prevStep, completeStep, skipStep, stepStatuses } = useGuidedSetupStore();

  const currentStepDef = GUIDED_SETUP_STEPS.find((s) => s.id === currentStep);
  const currentIdx = GUIDED_SETUP_STEPS.findIndex((s) => s.id === currentStep);
  const isFirstStep = currentIdx === 0;
  const isLastStep = currentIdx === GUIDED_SETUP_STEPS.length - 1;
  const currentStatus = stepStatuses[currentStep];
  const canSkip = currentStepDef && !currentStepDef.isRequired && currentStatus !== "completed";
  const isCompleted = currentStatus === "completed" || currentStatus === "skipped";

  const handleComplete = () => {
    // Only mark complete if the step hasn't already handled it
    if (stepStatuses[currentStep] !== "completed") {
      completeStep(currentStep);
    }
    if (!isLastStep) {
      nextStep();
    }
  };

  const handleSkip = () => {
    if (canSkip) {
      skipStep(currentStep);
      if (!isLastStep) {
        nextStep();
      }
    }
  };

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Step Header Bar */}
      <div className="flex items-center justify-between border-b px-8 py-4">
        <div className="flex items-center gap-3">
          {currentStepDef?.icon && (
            <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-lg">
              <currentStepDef.icon className="h-4 w-4" />
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold">
              {currentStep > 0 && <span className="text-muted-foreground mr-1.5">Step {currentStep}.</span>}
              {currentStepDef?.title}
            </h2>
            {/* <p className="text-xs text-muted-foreground">{currentStepDef?.estimatedTime} estimated</p> */}
          </div>
        </div>
        {isCompleted && (
          <div className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="currentColor">
              <path fillRule="evenodd" d="M8 16A8 8 0 108 0a8 8 0 000 16zm3.78-9.72a.75.75 0 00-1.06-1.06L6.5 9.44 5.28 8.22a.75.75 0 00-1.06 1.06l1.75 1.75a.75.75 0 001.06 0l4.75-4.75z" />
            </svg>
            Completed
          </div>
        )}
      </div>

      {/* Step Content */}
      <div className="flex-1 p-8">
        <StepRenderer stepId={currentStep} onComplete={handleComplete} onRefetchData={onRefetchData} />
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between border-t px-8 py-4">
        <Button
          variant="ghost"
          onClick={prevStep}
          disabled={isFirstStep}
          className="gap-2 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        <div className="flex items-center gap-3">
          {canSkip && (
            <Button variant="ghost" onClick={handleSkip} className="gap-2 text-muted-foreground cursor-pointer">
              <SkipForward className="h-4 w-4" />
              Skip
            </Button>
          )}
          {!isLastStep ? (
            <Button
              onClick={() => {
                if (isCompleted) {
                  nextStep();
                } else {
                  // Let the step handle its own completion
                  // This is a fallback "Next" for informational steps
                  handleComplete();
                }
              }}
              className="gap-2 cursor-pointer"
            >
              {isCompleted ? "Next" : "Continue"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleComplete} className="gap-2 cursor-pointer">
              {isCompleted ? "View Summary" : "Finish Setup"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
