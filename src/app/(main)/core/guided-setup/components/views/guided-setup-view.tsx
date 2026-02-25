"use client";

import { useGuidedSetupStore } from "../../hooks/use-guided-setup";
import { StepSidebar } from "../helpers/step-sidebar";
import { StepContentPanel } from "../helpers/step-content-panel";
import { Button } from "@/components/ui/button";
import { WandSparkles, Play, RotateCcw } from "lucide-react";

function WelcomeScreen() {
  const { startSetup } = useGuidedSetupStore();

  return (
    <div className="flex h-full items-center justify-center bg-background">
      <div className="mx-auto max-w-lg text-center space-y-6 p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <WandSparkles className="h-8 w-8 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Welcome to Asset Management Setup</h1>
          <p className="text-muted-foreground leading-relaxed">
            This guided wizard will walk you through setting up your entire asset management
            system — from inventory types and products to warehouses and field resources.
          </p>
        </div>

        <div className="rounded-lg border bg-card p-4 text-left space-y-3">
          <p className="text-sm font-medium">What you&apos;ll accomplish:</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {[
              "Create asset types & product catalog",
              "Add inventory items with serial numbers",
              "Set up warehouses & mobile resources",
              "Assign managers & field agents",
              "Map inventory to storage locations",
              "Learn about deployment & tracking",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <svg
                  className="h-4 w-4 shrink-0 mt-0.5 text-emerald-500"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 16A8 8 0 108 0a8 8 0 000 16zm3.78-9.72a.75.75 0 00-1.06-1.06L6.5 9.44 5.28 8.22a.75.75 0 00-1.06 1.06l1.75 1.75a.75.75 0 001.06 0l4.75-4.75z"
                  />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Button size="lg" onClick={startSetup} className="gap-2">
            <Play className="h-4 w-4" />
            Start Setup
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          Takes approximately 20–25 minutes. You can leave and resume anytime.
        </p>
      </div>
    </div>
  );
}

export function GuidedSetupView() {
  const { hasStarted, isComplete, resetSetup } = useGuidedSetupStore();

  if (!hasStarted) {
    return <WelcomeScreen />;
  }

  if (isComplete) {
    return (
      <div className="flex h-[calc(100dvh-60px)] items-center justify-center bg-background">
        <div className="mx-auto max-w-lg text-center space-y-6 p-8">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/30">
            <svg className="h-10 w-10 text-emerald-600 dark:text-emerald-400" viewBox="0 0 16 16" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M8 16A8 8 0 108 0a8 8 0 000 16zm3.78-9.72a.75.75 0 00-1.06-1.06L6.5 9.44 5.28 8.22a.75.75 0 00-1.06 1.06l1.75 1.75a.75.75 0 001.06 0l4.75-4.75z"
              />
            </svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Setup Complete!</h1>
            <p className="text-muted-foreground leading-relaxed">
              Your asset management system is configured and ready. You can now start managing
              your inventory, resources, and deployments.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button variant="outline" onClick={resetSetup} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Restart Setup
            </Button>
            <Button asChild>
              <a href="/core/assets-overview">Go to Asset Overview</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-60px)] overflow-hidden rounded-xl border bg-sidebar">
      {/* Left Panel — 28% */}
      <div className="hidden w-[28%] shrink-0 border-r border-sidebar-border lg:block overflow-hidden">
        <StepSidebar />
      </div>
      {/* Right Panel — 72% */}
      <div className="flex-1 overflow-hidden rounded-r-xl bg-background">
        <StepContentPanel />
      </div>
    </div>
  );
}