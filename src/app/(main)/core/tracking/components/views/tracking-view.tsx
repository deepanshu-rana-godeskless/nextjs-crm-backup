"use client";

import { useEffect, useMemo, useState } from "react";
import { useJsApiLoader } from "@react-google-maps/api";

import { MultiCombobox } from "@/components/ui/multi-select-combo-box";
import { ComboBox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";

import UserList from "../helpers/user-list";
import MapView from "../helpers/map-view";



import {
    SelectedFiltersSummary,
    type FilterItem,
} from "../container/selected-filters-summary";
import { authUtils } from "@/lib/auth-utils";
import { getMappedAgents, getMappedCustomer, getSkillGroupRoleData } from "../../services";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";

const TRAVEL_STATUS_OPTIONS = [
    { label: "Start Travel", value: "3" },
    { label: "End Travel", value: "4" },
    { label: "Start Work", value: "6" },
    { label: "End Work", value: "5" },
    { label: "Request For Closure", value: "7" },
];

const CHECKIN_STATUS_OPTIONS = [
    { label: "Available", value: "available" },
    { label: "Away", value: "away" },
];
// =======================================================
// PAGE
// =======================================================

export default function TrackingView() {
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    });

    const [mode, setMode] = useState("agents");
    const [search, setSearch] = useState("");
    const [selectedAgent, setSelectedAgent] = useState<any>(null);
    const [selectedGroups, setSelectedGroups] = useState<string[]>([])
    const [selectedSkills, setSelectedSkills] = useState<string[]>([])
    const [selectedTravelStatus, setSelectedTravelStatus] = useState<string[]>([])
    const [checkinStatus, setCheckinStatus] = useState<string | null>(null)
    const [allGroups, setAllGroups] = useState<any[]>([]);
    const [allSkills, setAllSkills] = useState<any[]>([]);
    const [loadingAgents, setLoadingAgents] = useState(false)
    const [agents, setAgents] = useState<any[]>([])
    const [customers, setCustomers] = useState<any[]>([])
    const token = authUtils.getToken() || "";
    const [openFilter, setOpenFilter] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0);

    const handleSetSelectedAgent = (agent: any) => {
        const hasValidCoords = agent?.lat != null && !isNaN(Number(agent?.lat)) && agent?.lng != null && !isNaN(Number(agent?.lng));
        if (!hasValidCoords && agent !== null) {
            toast.warning(`${agent?.name ?? "This agent"} has no location data`, {
                description: "Location coordinates are not available for this agent.",
                duration: 3000,
            });
            return;
        }
        setSelectedAgent(agent);
    };
    // ------------------ FILTERED AGENTS ------------------

    const groupOptions = useMemo(
        () =>
            allGroups.map((g) => ({
                label: g.name,
                value: g.name,
            })),
        [allGroups]
    );

    const skillOptions = useMemo(
        () =>
            allSkills
                .filter((s) => s.is_active)
                .map((s) => ({
                    label: s.name,
                    value: String(s.id),
                })),
        [allSkills]
    )




    // ------------------ FILTER SUMMARY ------------------

    const selectedFilterItems: FilterItem[] = [

        ...selectedGroups.map((v) => ({
            type: "group" as const,
            label: "Group",
            value: v,
        })),

        ...selectedSkills.map((id) => ({
            type: "skill" as const,
            label: "Skill",
            value: skillOptions.find((s) => s.value === id)?.label || String(id),
        })),

        ...selectedTravelStatus.map((id) => ({
            type: "status" as const,
            label: "Travel",
            value:
                TRAVEL_STATUS_OPTIONS.find((s) => s.value === id)?.label ||
                String(id),
        })),

        ...(checkinStatus
            ? [{
                type: "status" as const,
                label: "Availability",
                value: checkinStatus
            }]
            : [])
    ]
    useEffect(() => {
        if (mode === "customers") {
            clearAllFilters();
        }
    }, [mode]);

    useEffect(() => {
        setSelectedAgent(null)
    }, [mode])
    useEffect(() => {
        if (!token) return

        if (mode === "agents") {
            getAllFieldAgents()
        }

        if (mode === "customers") {
            getAllCustomers()
        }

    }, [mode])
    async function getAllCustomers() {
        setLoadingAgents(true)
        try {

            const res = await getMappedCustomer(token)

            if (!Array.isArray(res?.result)) {
                return;
            }

            const mappedCustomers = res.result.map((c: any) => ({
                id: c.user_id,

                name: c.user__full_name,

                avatar: c.user__full_name,

                lat: c.location__latitude,
                lng: c.location__longitude,

                role: "Customer",
                ticket_data: Array.isArray(c.ticket_data) ? c.ticket_data : [],
                location: `${c.location__name}`,

                skills: []
            }))

            setCustomers(mappedCustomers)

        } catch (err) {
        } finally {
            setLoadingAgents(false)

        }

    }
    const displayedData = useMemo(() => {
        const source = mode === "agents" ? agents : customers;

        if (!Array.isArray(source)) return [];

        return source.filter((item) => {
            if (item.name == null) return false;
            return item.name.toLowerCase().includes(search.toLowerCase());
        });
    }, [agents, customers, search, mode])

    useEffect(() => {
        async function loadTypes() {
            const allData = await getSkillGroupRoleData(token);
            setAllGroups(Array.isArray(allData?.data?.[0]?.group_data) ? allData.data[0].group_data : []);
            setAllSkills(Array.isArray(allData?.data?.[0]?.skill_data) ? allData.data[0].skill_data : []);
        }
        if (token) {
            loadTypes();
        }
    }, [token]);

    const payload = useMemo(() => ({
        group_name: selectedGroups,
        skills: selectedSkills.map(Number),
        checkin_status: checkinStatus ? [checkinStatus] : [],
        travel_status: selectedTravelStatus.map(Number)
    }), [
        selectedGroups,
        selectedSkills,
        checkinStatus,
        selectedTravelStatus
    ]);
    async function getAllFieldAgents() {
        setLoadingAgents(true);

        try {
            const res = await getMappedAgents(payload, token);

            if (!Array.isArray(res?.data)) {
                setAgents([]);
                return;
            }

            const mappedAgents = res.data.map((agent: any) => {
                const lat = agent.current_latitude ?? agent.base_latitude;
                const lng = agent.current_longitude ?? agent.base_longitude;

                const isValidLat = lat != null && !isNaN(Number(lat));
                const isValidLng = lng != null && !isNaN(Number(lng));

                return {
                    id: agent.agent_id,
                    name: agent.field_rep_name ?? "Unknown Agent",
                    role: agent.agent_role,
                    group: agent.group_name,
                    avatar: agent.profile_picture,
                    lat: isValidLat ? Number(lat) : null,
                    lng: isValidLng ? Number(lng) : null,
                    status: agent.status,
                    skills: Array.isArray(agent.skills) ? agent.skills.map((s: any) => s?.name).filter(Boolean) : [],
                    ongoing_visit: agent.ongoing_visit && typeof agent.ongoing_visit === 'object' && Array.isArray(agent.ongoing_visit.travel_visits) ? agent.ongoing_visit : undefined,
                    group_colour: agent.group_colour ?? "",
                    job: agent.travel_status?.name ?? ""
                };
            });

            setAgents(mappedAgents);
            setRefreshKey((v) => v + 1);
        } catch (err) {
        } finally {
            setLoadingAgents(false);
        }
    }
    useEffect(() => {
        if (token) {
            getAllFieldAgents();
        }
    }, [token]);

    const isSearchDisabled =
        selectedGroups.length === 0 &&
        selectedSkills.length === 0 &&
        selectedTravelStatus.length === 0 &&
        !checkinStatus;

    const handleRemoveFilter = (item: FilterItem) => {

        if (item.type === "group") {
            setSelectedGroups((prev) =>
                prev.filter((v) => v !== item.value)
            )
        }

        if (item.type === "skill") {
            const skill = skillOptions.find(
                (s) => s.label === item.value
            )

            if (skill) {
                setSelectedSkills((prev) =>
                    prev.filter((v) => v !== skill.value)
                )
            }
        }

        if (item.label === "Travel") {
            const travel = TRAVEL_STATUS_OPTIONS.find(
                (s) => s.label === item.value
            )

            if (travel) {
                setSelectedTravelStatus((prev) =>
                    prev.filter((v) => v !== travel.value)
                )
            }
        }

        if (item.label === "Availability") {
            setCheckinStatus(null)
        }
    }

    const clearAllFilters = () => {
        setSelectedGroups([]);
        setSelectedSkills([]);
        setCheckinStatus(null);
        setSelectedTravelStatus([])
    };

    useEffect(() => {
        const noFilters =
            selectedGroups.length === 0 &&
            selectedSkills.length === 0 &&
            selectedTravelStatus.length === 0 &&
            !checkinStatus;

        if (noFilters) {
            getAllFieldAgents(); // load all agents
        }
    }, [
        selectedGroups,
        selectedSkills,
        selectedTravelStatus,
        checkinStatus
    ]);


    const filterComponent = mode === "agents" && (
        <Popover open={openFilter} onOpenChange={setOpenFilter}>
            <PopoverTrigger asChild>
                <Button size="icon" variant="outline">
                    <SlidersHorizontal className="h-4 w-4" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-[280px] space-y-3">

                <MultiCombobox
                    options={groupOptions}
                    value={selectedGroups}
                    onChange={setSelectedGroups}
                    placeholder="Groups"

                />

                <MultiCombobox
                    options={skillOptions}
                    value={selectedSkills}
                    onChange={setSelectedSkills}
                    placeholder="Skills"
                />

                <MultiCombobox
                    options={TRAVEL_STATUS_OPTIONS}
                    value={selectedTravelStatus}
                    onChange={setSelectedTravelStatus}
                    placeholder="Travel Status"
                />

                <ComboBox
                    options={CHECKIN_STATUS_OPTIONS}
                    value={checkinStatus}
                    onChange={setCheckinStatus}
                    placeholder="Availability"
                />

                <div className="flex gap-2 pt-2">
                    <Button
                        className="flex-1"
                        onClick={() => {
                            getAllFieldAgents();
                            setOpenFilter(false);
                        }}
                    >
                        Search
                    </Button>

                    <Button
                        variant="outline"
                        className="flex-1"
                        onClick={clearAllFilters}
                    >
                        Reset
                    </Button>
                </div>

            </PopoverContent>
        </Popover>
    );
    if (!isLoaded) return <div className="p-6">Loading...</div>;

    // =======================================================
    // UI
    // =======================================================

    return (
        <div className="relative w-full h-screen overflow-hidden">

            {/* MAP */}
            <div className="absolute inset-0">
                <MapView
                    agents={displayedData}
                    selectedAgent={selectedAgent}
                    setSelectedAgent={handleSetSelectedAgent}
                    mode={mode}
                    refreshKey={refreshKey}

                />
            </div>

            {/* USER LIST */}
            <div
                className="
                    absolute z-10 drop-shadow-2xl
                    left-2 right-2 bottom-2
                    md:left-4 md:right-auto md:top-4 md:bottom-4
                    w-auto md:w-[380px]
                    "
            >
                <UserList
                    agents={displayedData}
                    search={search}
                    mode={mode}
                    setMode={setMode}
                    setSearch={setSearch}
                    setSelectedAgent={handleSetSelectedAgent}
                    loading={loadingAgents}
                    onRefresh={getAllFieldAgents}
                    filterUI={filterComponent}
                />
            </div>

        </div>
    );
}