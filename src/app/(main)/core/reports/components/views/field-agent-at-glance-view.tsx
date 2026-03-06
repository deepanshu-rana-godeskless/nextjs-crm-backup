"use client";

import * as React from "react";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import { FieldAgentAtGlanceHeader } from "../helpers/field-agent-at-glance/field-agent-at-glance-header";
import { FieldAgentAtGlanceStatsCards } from "../helpers/field-agent-at-glance/field-agent-at-glance-stats-cards";
import { getFieldAgentsList, getAgentAtGlanceReport } from "@/app/(main)/core/reports/services/index";
import type { FieldAgent, AgentAtGlanceRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// MAIN VIEW
// ============================================================================

export default function FieldAgentAtGlanceView() {
  // ── Field agents list ────────────────────────────────────────────────
  const [agents, setAgents] = React.useState<FieldAgent[]>([]);
  const [agentsLoading, setAgentsLoading] = React.useState(true);

  // ── Selected agent ───────────────────────────────────────────────────
  const [selectedAgentId, setSelectedAgentId] = React.useState<number | null>(
    null
  );

  // ── Date range (default: last 7 days) ─────────────────────────────────
  const [fromDt, setFromDt] = React.useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [toDt, setToDt] = React.useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Agent metrics data ───────────────────────────────────────────────
  const [agentMetrics, setAgentMetrics] = React.useState<AgentAtGlanceRow | null>(
    null
  );
  const [metricsLoading, setMetricsLoading] = React.useState(false);

  // ── Fetch agents on mount ──────────────────────────────────────────
  React.useEffect(() => {
    const fetchAgents = async () => {
      setAgentsLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getFieldAgentsList(token);
        if (res.status && res.data && Array.isArray(res.data)) {
          // API returns nested array: data[0] contains the agents
          const agentsList = Array.isArray(res.data[0]) ? res.data[0] : [];
          setAgents(agentsList);
        } else {
          setAgents([]);
        }
      } catch (err) {
        toast.error("Failed to load field agents. Please try again.");
        setAgents([]);
      } finally {
        setAgentsLoading(false);
      }
    };

    fetchAgents();
  }, []);

  // ── Fetch metrics when agent or dates change ────────────────────────
  React.useEffect(() => {
    if (!selectedAgentId) {
      setAgentMetrics(null);
      return;
    }

    const fetchMetrics = async () => {
      setMetricsLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getAgentAtGlanceReport(token, {
          id: selectedAgentId,
          from_dt: fromDt,
          to_dt: toDt,
        });
        if (res.status && res.data && res.data.length > 0) {
          setAgentMetrics(res.data[0]);
        } else {
          setAgentMetrics(null);
        }
      } catch (err) {
        toast.error("Failed to load agent metrics. Please try again.");
        setAgentMetrics(null);
      } finally {
        setMetricsLoading(false);
      }
    };

    fetchMetrics();
  }, [selectedAgentId, fromDt, toDt]);

  // ── Date change handler ────────────────────────────────────────────
  const handleDateChange = React.useCallback((from: string, to: string) => {
    setFromDt(from);
    setToDt(to);
  }, []);

  // ── Agent change handler ───────────────────────────────────────────
  const handleAgentChange = React.useCallback((agentId: number | null) => {
    setSelectedAgentId(agentId);
  }, []);

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Header with agent selection, date picker, and info banner */}
      <FieldAgentAtGlanceHeader
        agents={agents}
        selectedAgentId={selectedAgentId}
        onAgentChange={handleAgentChange}
        onDateChange={handleDateChange}
        loading={agentsLoading}
        showInfoBanner={!selectedAgentId}
      />

      {/* Stats cards (always shown) */}
      <FieldAgentAtGlanceStatsCards 
        data={agentMetrics} 
        isLoading={selectedAgentId ? metricsLoading : false}
      />
    </div>
  );
}
