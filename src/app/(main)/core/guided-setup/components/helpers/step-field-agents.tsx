"use client";

import * as React from "react";
import { StepCard } from "../shared/step-card";
import { InfoCallout } from "../shared/info-callout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, CheckCircle2, Users, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { getAllFieldAgent, getMobileResources, createNewFieldResource } from "../../services";
import { useGuidedSetupStore } from "../../hooks/use-guided-setup";

interface StepFieldAgentsProps {
  onComplete: () => void;
}

export function StepFieldAgents({ onComplete }: StepFieldAgentsProps) {
  const { completeStep } = useGuidedSetupStore();

  const [agent, setAgent] = React.useState<string | null>(null);
  const [resource, setResource] = React.useState<string | null>(null);
  const [agents, setAgents] = React.useState<any[]>([]);
  const [mobileResources, setMobileResources] = React.useState<any[]>([]);
  const [loadingAgents, setLoadingAgents] = React.useState(false);
  const [loadingResources, setLoadingResources] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [createdMappings, setCreatedMappings] = React.useState<string[]>([]);

  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setLoadingAgents(true);
    getAllFieldAgent(token)
      .then((res: any) => {
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res?.data?.[0]) ? res.data[0] : [];
        setAgents(list);
      })
      .catch(() => toast.error("Failed to load field agents"))
      .finally(() => setLoadingAgents(false));

    setLoadingResources(true);
    getMobileResources(token)
      .then((res: any) => {
        const list = Array.isArray(res?.data?.[0]) ? res.data[0] : Array.isArray(res?.data) ? res.data : [];
        setMobileResources(list);
      })
      .catch(() => toast.error("Failed to load mobile resources"))
      .finally(() => setLoadingResources(false));
  }, []);

  const agentOptions: ComboBoxOption[] = React.useMemo(
    () => agents.map((a: any) => ({ value: String(a.user_id), label: a.user__full_name })),
    [agents]
  );
  const resourceOptions: ComboBoxOption[] = React.useMemo(
    () => mobileResources.map((r: any) => ({ value: String(r.id), label: r.name })),
    [mobileResources]
  );

  const isFormValid = !!(agent && resource);

  const handleSubmit = async () => {
    if (!isFormValid) { toast.error("Please select both a field agent and resource"); return; }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No access token found");

      const response = await createNewFieldResource(
        { field_agent_id: Number(agent), invresource_id: Number(resource) },
        token
      );

      if (response.status === false) {
        throw new Error(response.error?.detail || "Failed to assign field agent");
      }

      const agentName = agents.find((a: any) => String(a.user_id) === agent)?.user__full_name || "Agent";
      const resourceName = mobileResources.find((r: any) => String(r.id) === resource)?.name || "Resource";
      setCreatedMappings((prev) => [...prev, `${agentName} → ${resourceName}`]);
      toast.success(`Field agent assigned to ${resourceName}`);
      setAgent(null);
      setResource(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkComplete = () => {
    completeStep(6, { createdMappings });
    onComplete();
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <InfoCallout variant="tip" title="Field Agent Responsibility">
        When you assign a field agent to a mobile resource (like a van or truck), that agent
        becomes <strong>responsible for tracking all inventory movements</strong> within that resource.
      </InfoCallout>

      {/* Visual mapping concept */}
      <div className="flex items-center justify-center gap-4 rounded-xl border bg-card p-6">
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30">
            <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-xs font-medium">Field Agent</p>
        </div>
        <ArrowRight className="h-5 w-5 text-muted-foreground" />
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/30">
            <svg className="h-6 w-6 text-orange-600 dark:text-orange-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <p className="text-xs font-medium">Mobile Resource</p>
        </div>
      </div>

      <StepCard
        title="Assign a Field Agent"
        description="Select a field agent and assign them to a mobile resource (van, truck, etc.)."
        icon={Users}
        stepNumber={6}
        badge="Optional"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Field Agent <span className="text-destructive">*</span></Label>
              <ComboBox
                options={agentOptions}
                value={agent}
                onChange={setAgent}
                placeholder={loadingAgents ? "Loading..." : "Select field agent"}
                disabled={isSubmitting || loadingAgents}
              />
            </div>
            <div className="space-y-2">
              <Label>Mobile Resource <span className="text-destructive">*</span></Label>
              <ComboBox
                options={resourceOptions}
                value={resource}
                onChange={setResource}
                placeholder={loadingResources ? "Loading..." : "Select resource"}
                disabled={isSubmitting || loadingResources}
              />
            </div>
          </div>
          <Button onClick={handleSubmit} disabled={!isFormValid || isSubmitting} size="sm" className="gap-2">
            {isSubmitting ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Assigning...</>
            ) : (
              <><Plus className="h-4 w-4" /> Assign Agent</>
            )}
          </Button>
        </div>
      </StepCard>

      {createdMappings.length > 0 && (
        <div className="rounded-lg border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="text-sm font-medium text-emerald-900 dark:text-emerald-200">
              {createdMappings.length} assignment{createdMappings.length !== 1 ? "s" : ""} created
            </p>
          </div>
          <div className="space-y-1">
            {createdMappings.map((m) => (
              <p key={m} className="text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="h-3 w-3" /> {m}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleMarkComplete} className="gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {createdMappings.length > 0 ? "Continue to next step" : "Skip or continue"}
        </Button>
      </div>
    </div>
  );
}
