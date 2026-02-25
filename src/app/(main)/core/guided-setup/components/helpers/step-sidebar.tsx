"use client";

import { CheckCircle2, Circle, Lock, ChevronRight } from "lucide-react";
import { Timeline } from "antd";
import { GUIDED_SETUP_STEPS } from "../../lib/guided-setup-steps";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { StepStatus } from "../../types/guided-setup";

function getTimelineDot(status: StepStatus, stepId: number, isCurrentStep: boolean) {
  if (status === "completed") {
    return (
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
      </div>
    );
  }
  if (status === "skipped") {
    return (
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </div>
    );
  }
  if (isCurrentStep || status === "active") {
    return (
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-primary/20">
        <span className="text-xs font-bold">{stepId}</span>
      </div>
    );
  }
  if (status === "available") {
    return (
      <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary/40 bg-background">
        <span className="text-xs font-medium text-primary/60">{stepId}</span>
      </div>
    );
  }
  // locked
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-muted bg-muted/50">
      <Lock className="h-3 w-3 text-muted-foreground/50" />
    </div>
  );
}

export function StepSidebar() {
  const { currentStep, stepStatuses, goToStep, getProgress, canNavigateToStep } = useGuidedSetupStore();
  const progress = getProgress();

  const timelineItems = GUIDED_SETUP_STEPS.map((step) => {
    const status = stepStatuses[step.id] || "locked";
    const isCurrentStep = step.id === currentStep;
    const canNavigate = canNavigateToStep(step.id);

    return {
      dot: getTimelineDot(status, step.id, isCurrentStep),
      children: (
        <button
          onClick={() => canNavigate && goToStep(step.id)}
          disabled={!canNavigate}
          className={cn(
            "w-full text-left transition-all rounded-md px-2 py-1.5 -mt-1",
            canNavigate && !isCurrentStep && "hover:bg-sidebar-accent cursor-pointer",
            isCurrentStep && "font-semibold",
            !canNavigate && "cursor-not-allowed opacity-50"
          )}
        >
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-sm leading-tight",
                isCurrentStep ? "text-sidebar-foreground" : "text-sidebar-foreground/70"
              )}
            >
              {step.shortTitle}
            </span>
            {step.isRequired && status !== "completed" && status !== "skipped" && (
              <span className="text-[10px] text-destructive font-medium">Required</span>
            )}
          </div>
          {isCurrentStep && (
            <p className="text-xs text-sidebar-foreground/50 mt-0.5 line-clamp-2 font-normal">
              {step.estimatedTime}
            </p>
          )}
        </button>
      ),
    };
  });

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="space-y-1 p-6 pb-4">
        <h1 className="text-xl font-bold tracking-tight">Asset Management</h1>
        <h2 className="text-base font-semibold text-sidebar-foreground/80">Guided Setup</h2>
        <p className="text-sm text-sidebar-foreground/60 leading-relaxed">
          Follow these steps to configure your asset management system from scratch.
        </p>
      </div>

      {/* Timeline */}
      <div className="flex-1 overflow-y-auto px-6 pb-2 custom-timeline">
        <style jsx global>{`
          .custom-timeline .ant-timeline {
            font-family: inherit !important;
          }
          .custom-timeline .ant-timeline-item-tail {
            border-inline-start: 2px solid var(--sidebar-border) !important;
            inset-inline-start: 13px !important;
          }
          .custom-timeline .ant-timeline-item-head {
            background: transparent !important;
            border: none !important;
            padding: 0 !important;
            width: 28px !important;
            height: 28px !important;
            inset-inline-start: 0 !important;
          }
          .custom-timeline .ant-timeline-item-head-custom {
            inset-inline-start: 0 !important;
            transform: translate(-50%, 0) !important;
            top: 2px !important;
          }
          .custom-timeline .ant-timeline-item-content {
            inset-inline-start: 10px !important;
            top: -2px !important;
            margin-inline-start: 24px !important;
          }
          .custom-timeline .ant-timeline-item {
            padding-bottom: 8px !important;
          }
          .custom-timeline .ant-timeline-item:last-child {
            padding-bottom: 0 !important;
          }
          .custom-timeline .ant-timeline-item:last-child .ant-timeline-item-tail {
            display: none !important;
          }
        `}</style>
        <Timeline
          items={timelineItems.map((item) => ({
            icon: item.dot,
            content: item.children,
          }))}
        />
      </div>

      {/* Progress Footer */}
      <div className="border-t border-sidebar-border p-6 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
            Progress
          </span>
          <span className="text-sm font-semibold text-sidebar-foreground">
            {progress.percent}%
          </span>
        </div>
        <Progress value={progress.percent} className="h-2" />
        <p className="text-xs text-sidebar-foreground/50">
          {progress.completed} of {progress.total} steps completed
        </p>
      </div>
    </div>
  );
}
