"use client";

import { useEffect, useMemo, useState } from "react";
import { useJsApiLoader } from "@react-google-maps/api";

import { MultiCombobox } from "@/components/ui/multi-select-combo-box";
import { ComboBox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, X } from "lucide-react";

import UserList from "../helper/user-list";
import MapView from "../helper/map-view";



import {
    SelectedFiltersSummary,
    type FilterItem,
} from "../container/selected-filters-summary";
import { authUtils } from "@/lib/auth-utils";
import { getMappedAgents, getMappedCustomer, getSkillGroupRoleData } from "../../services";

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

            const mappedCustomers = res.result.map((c: any) => ({
                id: c.user_id,

                name: c.user__full_name,

                avatar: c.user__full_name,

                lat: c.location__latitude,
                lng: c.location__longitude,

                role: "Customer",

                location: `${c.location__name}`,

                skills: []
            }))

            setCustomers(mappedCustomers)

        } catch (err) {
            console.error(err)
        } finally {
            setLoadingAgents(false)

        }

    }
    const displayedData = useMemo(() => {

        const source = mode === "agents" ? agents : customers

        return source.filter((item) =>
            item.name.toLowerCase().includes(search.toLowerCase())
        )

    }, [agents, customers, search, mode])
    useEffect(() => {
        async function loadTypes() {
            const allData = await getSkillGroupRoleData(token);
            setAllGroups(allData?.data?.[0]?.group_data)
            setAllSkills(allData?.data?.[0]?.skill_data)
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

            const mappedAgents = res?.data?.map((agent: any) => ({
                id: agent.agent_id,
                name: agent.field_rep_name,
                role: agent.agent_role,
                group: agent.group_name,
                avatar: agent.profile_picture,

                lat: agent.current_latitude ?? agent.base_latitude,
                lng: agent.current_longitude ?? agent.base_longitude,

                status: agent.status,
                skills: agent.skills.map((s: any) => s.name),

                job: agent.travel_status?.name ?? ""
            }));

            setAgents(mappedAgents);

        } catch (err) {
            console.error(err);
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
    if (!isLoaded) return <div className="p-6">Loading...</div>;

    // =======================================================
    // UI
    // =======================================================

    return (
        <div className="h-screen flex flex-col bg-background">

            {/* HEADER */}
            <div className="h-16 border-b px-6 flex  justify-between">

                {/* LEFT SIDE - Tabs */}
                <Tabs value={mode} onValueChange={setMode} className="w-[300] items-center">
                    <TabsList className="grid grid-cols-2">
                        <TabsTrigger value="agents">Field Agent</TabsTrigger>
                        <TabsTrigger value="customers">Customer</TabsTrigger>
                    </TabsList>
                </Tabs>

                {/* RIGHT SIDE - Filters */}
                {mode === "agents" && (
                    <div className="flex items-center gap-4">

                        <MultiCombobox
                            options={groupOptions}
                            value={selectedGroups}
                            onChange={setSelectedGroups}
                            placeholder="Select Groups"
                            width={220}
                        />

                        <MultiCombobox
                            options={skillOptions}
                            value={selectedSkills}
                            onChange={setSelectedSkills}
                            placeholder="Select Skills"
                            width={220}
                        />

                        <MultiCombobox
                            options={TRAVEL_STATUS_OPTIONS}
                            value={selectedTravelStatus}
                            onChange={setSelectedTravelStatus}
                            placeholder="Travel Status"
                            width={220}
                        />

                        <ComboBox
                            options={CHECKIN_STATUS_OPTIONS}
                            value={checkinStatus}
                            onChange={setCheckinStatus}
                            placeholder="Availability"
                            width={200}
                        />
                        <Button
                            onClick={getAllFieldAgents}
                            disabled={isSearchDisabled || loadingAgents}
                        >
                            <Search className="mr-2 h-4 w-4" />
                            {loadingAgents ? "Searching..." : "Search"}
                        </Button>
                        <Button variant="outline" onClick={clearAllFilters}>
                            <X className="mr-2 h-4 w-4" />
                            Reset
                        </Button>

                    </div>
                )}

            </div>

            {/* FILTER SUMMARY */}
            {mode === "agents" && (
                <SelectedFiltersSummary
                    items={selectedFilterItems}
                    onRemove={handleRemoveFilter}
                    onClear={clearAllFilters}
                />
            )}

            {/* MAIN CONTENT */}
            <div className="flex flex-1 overflow-hidden w-350">

                <UserList
                    agents={displayedData}
                    search={search}
                    mode={mode}
                    setSearch={setSearch}
                    setSelectedAgent={setSelectedAgent}
                    loading={loadingAgents}
                />

                <MapView
                    agents={displayedData}
                    selectedAgent={selectedAgent}
                    setSelectedAgent={setSelectedAgent}
                />

            </div>

        </div>
    );
}