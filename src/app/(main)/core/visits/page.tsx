"use client";

import { useEffect, useState } from "react";
import { ChildTicketContainer } from "./components/container/child-ticket-container";
import VisitStackView from "./components/views/visit-list";
import {
    bulkUpdateVisitRequest,
    bulkUpdateVisitResponse,
    deleteVisitRequest,
    deleteVisitResponse,
    VisitItem,
} from "./types/visit";
import { TicketDetails } from "../tickets/types/ticket";
import { getTicketDetails } from "../tickets/[ticket_id]/services";
import { authUtils } from "@/lib/auth-utils";
import { toast } from "sonner";
import { bulkUpdateVisit, deleteVisit, getAllGroups, getGroupBasedFA, updateVisit } from "./services";
import UpdateVisitPopUp from "./components/helper/update-visit-popup";
import ErrorPopUp from "./components/helper/error-popup";

function VisitsListPage({
    visits,
    ticket,
}: {
    visits: VisitItem[];
    ticket: TicketDetails | null;
}) {
    const [selectedVisits, setSelectedVisits] = useState<number[]>([]);
    const [showUpdatePopup, setShowUpdatePopup] = useState(false);
    const [showErrorPopup, setShowErrorPopup] = useState(false);
    const [diffTimeFlag, setDiffTimeFlag] = useState(false);
    const [allGroups, setAllGroups] = useState<any[]>([]);
    const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
    const [warningMessage, setWarningMessage] = useState<string | null>(null);
    const [agents, setAgents] = useState<any[]>([]);
    const [expectedStartTime, setExpectedStartTime] = useState<string | null>(null);
    const [expectedEndTime, setExpectedEndTime] = useState<string | null>(null);
    const [visitDate, setVisitDate] = useState<Date | null>(null);
    const [selectedAgentId, setSelectedAgentId] = useState<number | null>(null);


    const token = authUtils.getToken() || "";

    /* ✅ Fetch groups ONCE */
    useEffect(() => {
        if (!token) return;
        getAllGroups(token).then((res) => {
            setAllGroups(res?.data ?? []);
        });
    }, [token]);

    const handleSelectVisit = (visitId: number, checked: boolean) => {
        setSelectedVisits((prev) =>
            checked ? [...prev, visitId] : prev.filter((id) => id !== visitId)
        );
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) setSelectedVisits(visits.map((v) => v.id));
        else setSelectedVisits([]);
    };

    const handleBulkDelete = async () => {
        if (!token) return;

        try {
            const payload: deleteVisitRequest = {
                visit_ids: selectedVisits,
                ticket_id: ticket?.id || 0,
            };

            const res: deleteVisitResponse = await deleteVisit(token, payload);

            if (res?.status) {
                toast.success(res?.data?.[0]?.msg ?? "Deleted successfully");
                if (ticket?.id) {
                    await getTicketDetails(token, ticket.id);
                    window.location.reload();
                }
            } else {
                toast.error("Failed to delete visits");
            }
        } catch {
            toast.error("Error deleting visits");
        }
    };

    const handleBulkUpdate = async () => {
        console.log("Handle Bulk Update Called", selectedVisits);
        if (!visits.length) {
            setShowErrorPopup(true);
            return;
        }

        try {
            const payload: bulkUpdateVisitRequest = {
                visit_ids: visits.map((v) => String(v.id)),
            };
            console.log("Payload for Bulk Update:", payload);
            const res: bulkUpdateVisitResponse = await bulkUpdateVisit(token, payload);
            console.log("Bulk Update Response:", res.data?.[0]?.start_time, res.data?.[0]?.end_time);
            if (res?.status) {
                const startIso = res.data[0].start_time;
                const endIso = res.data[0].end_time;

                setVisitDate(new Date(startIso)); // 👈 IMPORTANT
                setExpectedStartTime(isoToTime24(startIso));
                setExpectedEndTime(isoToTime24(endIso));

                setShowUpdatePopup(true);
            } else {
                const parsed = JSON.parse(res?.error?.message ?? "{}");
                console.log("Parsed Error:", parsed);
                if (parsed?.error?.diff_time_flag ?? false) {
                    setDiffTimeFlag(parsed?.error?.diff_time_flag ?? false);
                    setWarningMessage("For updating, the selected visits should have the same timings.");
                } else if (parsed?.error?.diff_fr_flag ?? false) {
                    setDiffTimeFlag(parsed?.error?.diff_fr_flag ?? false);
                    setWarningMessage("For updating, the selected visits should have the same field agent.");
                } else if (parsed?.error?.diff_time_and_fr ?? false) {
                    setDiffTimeFlag(parsed?.error?.diff_time_and_fr ?? false);
                    setWarningMessage("For updating, the selected visits should have the same field agent or Timing.");
                }
                setShowErrorPopup(true);
            }
        } catch {
            setShowErrorPopup(true);
        }
    };
    const handleEndTimeChange = (value: string | null) => {
        if (!value || !expectedStartTime) return;

        const startMinutes = timeToMinutes(expectedStartTime);
        const endMinutes = timeToMinutes(value);

        // ⛔ Rule 2: end must be after start
        if (endMinutes <= startMinutes) {
            toast.error("End time must be after start time");
            return;
        }

        // ⛔ Rule 3: minimum 1 hour difference
        if (endMinutes - startMinutes < 60) {
            toast.error(
                "Difference between Start Time and End Time should be 1 hour or more!"
            );
            return;
        }

        setExpectedEndTime(value);
    };

    const handleStartTimeChange = (value: string | null) => {
        if (!value || !visitDate) return;

        const startMinutes = timeToMinutes(value);

        // ⛔ Rule 1: start >= now (ONLY if today)
        if (isToday(visitDate)) {
            const nowMinutes = getNowMinutes();
            if (startMinutes < nowMinutes) {
                toast.error("Start time cannot be before current time");
                return;
            }
        }

        setExpectedStartTime(value);

        // 🔁 Revalidate end time if already selected
        if (expectedEndTime) {
            const endMinutes = timeToMinutes(expectedEndTime);

            // ⛔ Rule 2 + 3
            if (endMinutes - startMinutes < 60) {
                setExpectedEndTime(null);
            }
        }
    };

    function isoToTime24(iso: string): string {
        const d = new Date(iso);
        return `${String(d.getHours()).padStart(2, "0")}:${String(
            d.getMinutes()
        ).padStart(2, "0")}`;
    }

    function timeToMinutes(time: string): number {
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
    }
    function getNowMinutes(): number {
        const now = new Date();
        return now.getHours() * 60 + now.getMinutes();
    }
    function isToday(date: Date): boolean {
        const now = new Date();
        return (
            date.getFullYear() === now.getFullYear() &&
            date.getMonth() === now.getMonth() &&
            date.getDate() === now.getDate()
        );
    }

    const handleGroupChange = async (groupId: string | null) => {
        setSelectedGroupId(groupId);

        const selectedGroup = allGroups.find(
            (group) => String(group.id) === groupId
        );

        if (selectedGroup) {
            // onGroupSelected(selectedGroup);
            const payload = {
                group_name: selectedGroup.name,
            }
            await getGroupBasedFA(token, payload).then((res: any) => {
                const fieldAgents = res?.data ?? [];
                // const selectedFA = fieldAgents.length > 0 ? fieldAgents[0] : null;

                // 🔥 Call API / Function to assign Field Agent
                console.log("Selected Field Agent:", fieldAgents);
                setAgents(fieldAgents);
            });
            console.log("Selected Group:", selectedGroup);

        }
    };
    const handleAgentSelected = (agent: any) => {
        console.log("Agent selected in parent:", agent);
        setSelectedAgentId(agent.agent_id);
        // 🔥 call API here
    };
    function timeToApiFormat(time: string): string {
        return `${time}:00`;
    }

    const buildBulkUpdatePayload = () => {
        if (
            !selectedGroupId ||
            !selectedAgentId ||
            !expectedStartTime ||
            !expectedEndTime
        ) {
            toast.error("Please select all required fields");
            return null;
        }

        const payload = {
            visit_ids: selectedVisits.map(String),
            assigned_agent_id: selectedAgentId,
            timezone: "Asia/Calcutta",
            group_id: selectedGroupId,
            expected_start_time: timeToApiFormat(expectedStartTime),
            expected_end_time: timeToApiFormat(expectedEndTime),
        };

        return payload;
    };
    const handleUpdateConfirm = async () => {
        const payload = buildBulkUpdatePayload();

        if (!payload) return;

        console.log("FINAL BULK UPDATE PAYLOAD:", payload);

        // 🔜 later: call API here
        await updateVisit(token, payload).then((res: any) => {
            // const selectedFA = fieldAgents.length > 0 ? fieldAgents[0] : null;

            // 🔥 Call API / Function to assign Field Agent
            console.log("Selected Field Agent:", res);
            toast.success(res?.data?.[0]?.msg || "Visits updated successfully");
        });
    };

    return (
        <>
            <ChildTicketContainer
                selectedVisits={selectedVisits}
                onSelectAll={handleSelectAll}
                onBulkDelete={handleBulkDelete}
                onBulkUpdate={handleBulkUpdate}
                totalVisits={visits.length}
                ticket={ticket}
            />

            <VisitStackView
                visits={visits}
                selectedVisits={selectedVisits}
                onSelectVisit={handleSelectVisit}
                ticket={ticket}
            />

            <UpdateVisitPopUp
                open={showUpdatePopup}
                onClose={() => setShowUpdatePopup(false)}
                allGroups={allGroups}
                selectedGroupId={selectedGroupId}
                onGroupChange={handleGroupChange}
                agents={agents}
                onAgentSelected={handleAgentSelected}

                expectedStartTime={expectedStartTime}
                expectedEndTime={expectedEndTime}
                onStartTimeChange={handleStartTimeChange}
                onEndTimeChange={handleEndTimeChange}
                onConfirm={handleUpdateConfirm}   // 👈 ADD THIS

            />


            <ErrorPopUp
                open={showErrorPopup}
                onClose={() => setShowErrorPopup(false)}
                diffTimeFlag={diffTimeFlag}
                message={warningMessage}
            />
        </>
    );
}

export default VisitsListPage;
