"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Rocket,
  AlertTriangle,
  XCircle,
  ArrowRightLeft,
  PackageCheck,
} from "lucide-react";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepDeployAssetsProps {
  onComplete: () => void;
}

const STATUSES = [
  {
    key: "deployed",
    label: "Deployed",
    icon: Rocket,
    color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400",
    badgeVariant: "default" as const,
    description:
      "The asset is actively in use and assigned to an end-user or location. It is part of the working fleet.",
    example: 'A Dell Latitude laptop issued to John is marked "Deployed".',
  },
  {
    key: "faulty",
    label: "Faulty",
    icon: AlertTriangle,
    color: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400",
    badgeVariant: "secondary" as const,
    description:
      "The asset has a defect or issue and has been pulled from active use. It may be pending repair or RMA.",
    example: 'A laptop with a broken screen is set to "Faulty" until repaired.',
  },
  {
    key: "eol",
    label: "End of Life (EOL)",
    icon: XCircle,
    color: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
    badgeVariant: "destructive" as const,
    description:
      "The asset has reached the end of its useful life. It should be disposed of, recycled, or archived.",
    example: 'A 7-year-old server is flagged "EOL" and removed from the asset register.',
  },
];

export function StepDeployAssets({ onComplete }: StepDeployAssetsProps) {
  const { completeStep } = useGuidedSetupStore();
  const [acknowledged, setAcknowledged] = React.useState(false);

  const handleComplete = () => {
    completeStep(9, { acknowledged: true });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="What is deployment?">
        Deploying an asset means <strong>changing its status</strong> to reflect its real-world
        state. Once an inventory item is assigned to a resource location, its status is updated to &quot;deployed&quot;.
      </InfoCallout>

      {/* Lifecycle flow visual */}
      <div className="rounded-xl border bg-card p-5">
        <p className="text-sm font-medium mb-4 text-center">Asset Lifecycle Flow</p>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <Badge variant="outline" className="gap-1 py-1.5 px-3">
            <PackageCheck className="h-3.5 w-3.5" />
            In Stock
          </Badge>
          <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          <Badge className="gap-1 py-1.5 px-3 bg-emerald-600">
            <Rocket className="h-3.5 w-3.5" />
            Deployed
          </Badge>
          <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          <Badge variant="secondary" className="gap-1 py-1.5 px-3">
            <AlertTriangle className="h-3.5 w-3.5" />
            Faulty
          </Badge>
          <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          <Badge variant="destructive" className="gap-1 py-1.5 px-3">
            <XCircle className="h-3.5 w-3.5" />
            EOL
          </Badge>
        </div>
      </div>

      <StepCard
        title="Understanding Asset Statuses"
        description="Every asset passes through these status stages. Learn what each one means so you can manage your fleet effectively."
        icon={Rocket}
        stepNumber={9}
      >
        <div className="space-y-4">
          {STATUSES.map((status) => {
            const Icon = status.icon;
            return (
              <div
                key={status.key}
                className="rounded-lg border p-4 space-y-2 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${status.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{status.label}</p>
                    <p className="text-xs text-muted-foreground">{status.description}</p>
                  </div>
                </div>
                <div className="ml-[52px] rounded-md bg-muted/50 px-3 py-2">
                  <p className="text-xs text-muted-foreground italic">
                    <strong>Example:</strong> {status.example}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </StepCard>

      <InfoCallout variant="info" title="Where do I deploy from?">
        You can change an asset&apos;s status directly from the <strong>Resource Inventory</strong>{" "}
        table in the resources section in the CRM's sidebar. Select an asset row, click the status dropdown, and choose the appropriate status.
        This step is just to help you understand the concept!
      </InfoCallout>

      <div className="flex justify-end">
        <Button
          onClick={() => {
            setAcknowledged(true);
            handleComplete();
          }}
          className="gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          Got it — continue
        </Button>
      </div>
    </div>
  );
}
