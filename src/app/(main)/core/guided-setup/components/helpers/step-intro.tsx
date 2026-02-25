"use client";

import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Play, BookOpen, Zap, Package, Warehouse, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepIntroProps {
  onComplete: () => void;
}

const FLOW_STEPS = [
  { icon: Package, label: "Create asset types", desc: "Define categories like Electronics, Furniture" },
  { icon: Package, label: "Build product catalog", desc: "Add models under each type" },
  { icon: Package, label: "Add inventory items", desc: "Register physical items with serial numbers" },
  { icon: Warehouse, label: "Set up resources", desc: "Create warehouses & mobile storage" },
  { icon: Users, label: "Assign people", desc: "Map managers & field agents" },
  { icon: ArrowRight, label: "Track deployments", desc: "Deploy assets and monitor status" },
];

export function StepIntro({ onComplete }: StepIntroProps) {
  const { completeStep, nextStep } = useGuidedSetupStore();

  const handleStart = () => {
    completeStep(0);
    nextStep();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <StepCard
        title="Welcome to Asset Management Setup"
        description="This wizard walks you through the complete setup process. Each step builds on the previous one, so we recommend following the order."
        icon={Zap}
      >
        <div className="space-y-6">
          {/* Video Placeholder */}
          <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 aspect-video flex items-center justify-center">
            <div className="text-center space-y-3">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 backdrop-blur-sm">
                <Play className="h-7 w-7 text-primary ml-1" />
              </div>
              <div>
                <p className="text-sm font-medium">Overview Video</p>
                <p className="text-xs text-muted-foreground">Watch a 30-second walkthrough of the setup process</p>
              </div>
            </div>
          </div>

          <InfoCallout variant="info" title="How this works">
            Each step has a simple form to fill out. We&apos;ll guide you with tips, examples, and
            explanations along the way. You can always come back and make changes later from the
            individual module pages.
          </InfoCallout>

          {/* Flow Overview */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Here&apos;s what you&apos;ll set up:</p>
            <div className="grid gap-2">
              {FLOW_STEPS.map((step, i) => (
                <div
                  key={step.label}
                  className="flex items-center gap-3 rounded-lg border bg-card p-3 text-sm transition-colors hover:bg-accent/50"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <span className="text-xs font-bold">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{step.label}</p>
                    <p className="text-xs text-muted-foreground">{step.desc}</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground/30 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </StepCard>

      {/* CTA */}
      <div className="flex items-center justify-center gap-3">
        <Button size="lg" onClick={handleStart} className="gap-2 px-8">
          <Zap className="h-4 w-4" />
          Let&apos;s Begin
        </Button>
      </div>
    </div>
  );
}
