"use client";

import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Zap,CircleChevronRight } from "lucide-react";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepIntroProps {
  onComplete: () => void;
}

export function StepIntro({ onComplete }: StepIntroProps) {
  const { completeStep, nextStep } = useGuidedSetupStore();

  const handleStart = () => {
    completeStep(0);
    nextStep();
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {/* Header Section with Badge */}
      <div className="space-y-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
            <Play className="h-3 w-3" />
            Watch the demo
          </Badge>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">See How GoDeskless&apos;s Asset Management Works in Minutes</h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            Watch our guided video to learn how to set up and manage your assets and resources step-by-step. Simply press play and we’ll walk you through it.
          </p>
        </div>
      </div>

      {/* Video Player */}
      <div className="rounded-xl border overflow-hidden bg-black">
        <video
          className="w-full aspect-video"
          controls
          controlsList="nodownload"
          crossOrigin="anonymous"
          preload="metadata"
        >
          <source src="/fieldlink/videos/asset-management-demo.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* CTA */}
      <div className="flex items-center justify-center">
        <Button size="lg" onClick={handleStart} className="gap-2 px-8 cursor-pointer">
          <CircleChevronRight className="h-4 w-4" />
          Let&apos;s Begin
        </Button>
      </div>
    </div>
  );
}
