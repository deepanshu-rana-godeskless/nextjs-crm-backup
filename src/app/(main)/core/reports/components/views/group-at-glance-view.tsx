"use client";

import * as React from "react";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import { GroupAtGlanceHeader } from "../helpers/group-at-glance/group-at-glance-header";
import { GroupAtGlanceStatsCards } from "../helpers/group-at-glance/group-at-glance-stats-cards";
import { getGroupsList, getGroupAtGlanceReport } from "@/app/(main)/core/reports/services/index";
import type { Group, GroupAtGlanceRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// MAIN VIEW
// ============================================================================

export default function GroupAtGlanceView() {
  // ── Groups list ────────────────────────────────────────────────
  const [groups, setGroups] = React.useState<Group[]>([]);
  const [groupsLoading, setGroupsLoading] = React.useState(true);

  // ── Selected group ───────────────────────────────────────────────────
  const [selectedGroupId, setSelectedGroupId] = React.useState<number | null>(
    null
  );

  // ── Date range (default: last 7 days) ─────────────────────────────────
  const [fromDt, setFromDt] = React.useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [toDt, setToDt] = React.useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Group metrics data ───────────────────────────────────────────────
  const [groupMetrics, setGroupMetrics] = React.useState<GroupAtGlanceRow | null>(
    null
  );
  const [metricsLoading, setMetricsLoading] = React.useState(false);

  // ── Fetch groups on mount ──────────────────────────────────────────
  React.useEffect(() => {
    const fetchGroups = async () => {
      setGroupsLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getGroupsList(token);
        if (res.status && res.data && Array.isArray(res.data)) {
          // API returns nested array: data[0] contains the groups
          const groupsList = Array.isArray(res.data[0]) ? res.data[0] : [];
          setGroups(groupsList);
        } else {
          setGroups([]);
        }
      } catch (err) {
        toast.error("Failed to load groups. Please try again.");
        setGroups([]);
      } finally {
        setGroupsLoading(false);
      }
    };

    fetchGroups();
  }, []);

  // ── Fetch metrics when group or dates change ────────────────────────
  React.useEffect(() => {
    if (!selectedGroupId) {
      setGroupMetrics(null);
      return;
    }

    const fetchMetrics = async () => {
      setMetricsLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getGroupAtGlanceReport(token, {
          id: selectedGroupId,
          from_dt: fromDt,
          to_dt: toDt,
        });
        if (res.status && res.data && res.data.length > 0) {
          setGroupMetrics(res.data[0]);
        } else {
          setGroupMetrics(null);
        }
      } catch (err) {
        toast.error("Failed to load group metrics. Please try again.");
        setGroupMetrics(null);
      } finally {
        setMetricsLoading(false);
      }
    };

    fetchMetrics();
  }, [selectedGroupId, fromDt, toDt]);

  // ── Date change handler ────────────────────────────────────────────
  const handleDateChange = React.useCallback((from: string, to: string) => {
    setFromDt(from);
    setToDt(to);
  }, []);

  // ── Group change handler ───────────────────────────────────────────
  const handleGroupChange = React.useCallback((groupId: number | null) => {
    setSelectedGroupId(groupId);
  }, []);

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Header with group selection, date picker, and info banner */}
      <GroupAtGlanceHeader
        groups={groups}
        selectedGroupId={selectedGroupId}
        onGroupChange={handleGroupChange}
        onDateChange={handleDateChange}
        loading={groupsLoading}
        showInfoBanner={!selectedGroupId}
      />

      {/* Stats cards (always shown) */}
      <GroupAtGlanceStatsCards 
        data={groupMetrics} 
        isLoading={selectedGroupId ? metricsLoading : false}
      />
    </div>
  );
}
