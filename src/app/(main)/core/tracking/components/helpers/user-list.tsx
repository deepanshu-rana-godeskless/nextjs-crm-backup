"use client"

import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RefreshCw, Search } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChevronDown } from "lucide-react"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
type VisitInfo = {
    id: number
    child_ticket_id: number | null | string
    name: string
    accept_reject: number
}
type TicketInfo = {
    id?: number
    fw_ticket_id?: number | null | string
    name?: string
    ticket_status?: string
}
type Entity = {
    id: number
    name: string
    role?: string
    location?: string
    avatar?: string
    skills?: string[]
    status?: string
    lat?: number | null
    lng?: number | null
    ticket_data?: TicketInfo[]
    ongoing_visit?: {
        total_count?: number | undefined
        travel_visits: VisitInfo[]
    }
    group_colour?: string
    group?: string
}

type Props = {
    agents: Entity[]
    search: string
    mode: string
    setMode: (v: string) => void
    setSearch: (v: string) => void
    setSelectedAgent: (agent: Entity) => void
    loading: boolean;
    onRefresh?: () => void
    filterUI?: React.ReactNode
}

export default function UserList({
    agents,
    search,
    mode,
    setMode,
    setSearch,
    setSelectedAgent,
    loading,
    onRefresh,
    filterUI,
}: Props) {
    const [imgError, setImgError] = useState(false)
    const [expandedId, setExpandedId] = useState<number | null>(null)
    const [details, setDetails] = useState<Record<number, any>>({})
    const TRAVEL_STATUS_MAP: Record<number, string> = {
        3: "Start Travel",
        4: "End Travel",
        6: "Start Work",
        5: "End Work",
        7: "Request For Closure",
    }
    async function toggleExpand(agentId: number) {
        if (expandedId === agentId) {
            setExpandedId(null)
            return
        }

        setExpandedId(agentId)

        if (!details[agentId]) {
            // await fetchAgentDetails(agentId)
        }
    }
    function getInitials(name: string) {
        if (!name) return "";

        const words = name
            .trim()
            .split(" ")
            .filter((w) => /^[A-Za-z]/.test(w)); // ignore numbers

        if (words.length === 0) return "";

        if (words.length === 1) {
            return words[0][0].toUpperCase();
        }

        return (words[0][0] + words[1][0]).toUpperCase();
    }

    function AgentSkeleton() {
        return (
            <>
                {Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="relative overflow-hidden rounded-xl border border-border bg-card
                                shadow-sm hover:shadow-md hover:bg-accent/40 transition cursor-pointer w-[350] p-1">
                        <CardContent className="p-4 flex gap-4 items-start">
                            <Skeleton className="h-10 w-10 rounded-full" />

                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-[120px]" />
                                <Skeleton className="h-3 w-[80px]" />

                                <div className="flex gap-1 mt-2">
                                    <Skeleton className="h-5 w-[50px] rounded-md" />
                                    <Skeleton className="h-5 w-[60px] rounded-md" />
                                    <Skeleton className="h-5 w-[40px] rounded-md" />
                                </div>
                            </div>

                        </CardContent>
                    </Card>
                ))}
            </>
        );
    }
    return (
        <div className="h-[65vh] md:h-full w-full bg-muted rounded-xl shadow-xl flex flex-col overflow-hidden **pr-0**">            <div className="p-3 border-b bg-background flex items-center flex-col gap-3">
            <div className="flex justify-center md:hidden py-2">
                <div className="w-10 h-1.5 rounded-full bg-muted"></div>
            </div>
            <Tabs
                value={mode}
                onValueChange={(v) => {
                    setMode(v)
                    setSearch("")
                }}
            >
                <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="agents">Field Agent</TabsTrigger>
                    <TabsTrigger value="customers">Customer</TabsTrigger>
                </TabsList>
            </Tabs>

        </div>

            <div className="px-3 flex flex-col gap-4">

                <div className="flex gap-2 mt-2">

                    <div className="relative flex-1 pr-2">
                        <Search className="absolute left-3 top-2.5 h-4 w-4" />

                        <Input
                            placeholder={`Search ${mode === "customers" ? "customer" : "agent"}`}
                            className="pl-9 h-9 rounded-lg bg-background border-border focus-visible:ring-1 focus-visible:ring-ring"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    {mode === "agents" && <>
                        {filterUI}

                        <Button
                            size="icon"
                            variant="outline"
                            onClick={onRefresh}
                        >
                            <RefreshCw className="h-4 w-4" />
                        </Button>

                    </>}
                </div>
            </div>
            {/* LIST */}
            <ScrollArea className="flex-1 py-3 md:py-4 overflow-auto  px-3">
                <div className="space-y-3">

                    {loading ? (

                        <AgentSkeleton />

                    ) : agents.length === 0 ? (

                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <p className="text-sm font-medium text-muted-foreground">
                                No {mode === "customer" ? "customer(s)" : "agent(s)"} found
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                Try adjusting your filters or search.
                            </p>
                        </div>

                    ) : (agents.map((agent) => {
                        const hasDropdownData =
                            (mode === "agents" && (Array.isArray(agent.ongoing_visit?.travel_visits) && agent.ongoing_visit.travel_visits.length > 0)) ||
                            (mode === "customers" && (Array.isArray(agent.ticket_data) && agent.ticket_data.length > 0));
                        const hasLocation = agent.lat != null && agent.lng != null;
                        return (
                            <Card
                                key={agent.id}
                                onClick={() => setSelectedAgent(agent)}
                                className="
                                relative overflow-hidden
                                rounded-xl
                                border border-border
                                bg-card
                                shadow-sm hover:shadow-md
                                hover:bg-accent/40
                                transition cursor-pointer
                                w-[350]
                                p-1
                            "
                            >

                                {/* LEFT STATUS BAR */}
                                <div
                                    className={`
                                    absolute left-[0px] top-[0px] bottom-[0px] w-1.5 
                                    rounded-l-xl
                                    ${mode === "customers"
                                            ? "bg-blue-500"
                                            : agent.status === "available"
                                                ? "bg-emerald-700"
                                                : "bg-red-500"
                                        }
                                `}
                                />

                                <CardContent className="p-4 flex gap-4 items-start">
                                    {/* Avatar */}
                                    <Avatar className={`h-12 w-12 ring-2 
                                ${mode === "customers"
                                            ? "ring-blue-400"
                                            : agent.status === "available"
                                                ? "ring-emerald-700/50"
                                                : "ring-red-400/50"
                                        }
                                `}
                                    >
                                        <AvatarImage
                                            src={agent.avatar}
                                            alt={agent.name}
                                            className="object-cover"
                                            onError={() => setImgError(true)}
                                        />
                                        <AvatarFallback>
                                            {getInitials(agent.name)}
                                        </AvatarFallback>
                                    </Avatar>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">

                                        {/* Name */}
                                        <p className="text-sm font-semibold truncate text-card-foreground capitalize">
                                            {agent.name}
                                        </p>

                                        {/* Subtitle */}
                                        <p className="text-xs text-muted-foreground mt-1 truncate">
                                            {mode === "customers"
                                                ? agent.location
                                                : agent.role}
                                        </p>

                                        {/* No location badge */}
                                        {mode === "agents" && !hasLocation && (
                                            <Badge
                                                variant="outline"
                                                className="text-[10px] px-1.5 py-[1px] mt-1 text-muted-foreground border-muted-foreground/30"
                                            >
                                                No location
                                            </Badge>
                                        )}

                                        {/* Skills */}
                                        {Array.isArray(agent.skills) && agent.skills.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mt-2">

                                                {agent.skills.slice(0, 3).map((s) => (
                                                    <Badge
                                                        key={s}
                                                        variant="secondary"
                                                        className="text-[10px] px-2 py-[2px] rounded-md"
                                                    >
                                                        {s}
                                                    </Badge>
                                                ))}

                                                {agent.skills.length > 3 && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px]"
                                                    >
                                                        +{agent.skills.length - 3}
                                                    </Badge>
                                                )}
                                            </div>
                                        )}

                                    </div>
                                    {mode === "agents" && (
                                        <TooltipProvider delayDuration={150}>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <span
                                                        aria-hidden="true"
                                                        className="ml-2 mt-3 h-2.5 w-2.5 rounded-full border cursor-default"
                                                        style={{
                                                            backgroundColor: agent.group_colour ?? "transparent",
                                                            borderColor: agent.group_colour ?? "hsl(var(--border))",
                                                        }}
                                                    />
                                                </TooltipTrigger>

                                                <TooltipContent side="top">
                                                    Group: {agent.group ?? "Unknown"}
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    )}

                                    <button
                                        disabled={!hasDropdownData}
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            if (hasDropdownData) toggleExpand(agent.id)
                                        }}
                                        className={`
                                                ml-auto flex items-center justify-center
                                                rounded-md p-1.5
                                                transition
                                                ${hasDropdownData
                                                ? "text-foreground hover:bg-muted"
                                                : "text-muted-foreground/50 cursor-not-allowed"
                                            }
                                        `}
                                    >
                                        <ChevronDown
                                            className={`
                                                h-5 w-5
                                                transition-transform duration-200
                                                ${expandedId === agent.id ? "rotate-180" : ""}
                                                ${!hasDropdownData ? "opacity-100" : ""}
                                                `}
                                        />
                                    </button>
                                </CardContent>
                                {expandedId === agent.id && (
                                    <div className="px-4 pb-4">
                                        <div className="rounded-xl border bg-muted/30 shadow-sm px-4 py-2 space-y-3">

                                            {/* ================= AGENT VISITS ================= */}
                                            {mode === "agents" &&
                                                Array.isArray(agent.ongoing_visit?.travel_visits) &&
                                                agent.ongoing_visit.travel_visits.map((visit) => (
                                                    <div
                                                        key={visit.id}
                                                        className="flex gap-3 items-start rounded-lg  py-2 px-1 hover:bg-muted/40 transition"
                                                    >

                                                        {/* Ticket ID */}
                                                        <Badge
                                                            variant="secondary"
                                                            className="
                                                            shrink-0
                                                            font-semibold
                                                            text-xs
                                                            px-2.5 py-1
                                                            rounded-md
                                                            bg-primary/10
                                                            text-primary
                                                        "
                                                        >
                                                            #{visit.id}
                                                        </Badge>

                                                        {/* Ticket Content */}
                                                        <div className="flex flex-col gap-1 text-sm flex-1">

                                                            {/* NAME */}
                                                            <p className="font-semibold text-foreground leading-snug">
                                                                {visit.name}
                                                            </p>

                                                            {/* STATUS */}
                                                            <div className="flex items-center gap-2">

                                                                <span className="text-xs font-semibold text-muted-foreground">
                                                                    Status
                                                                </span>

                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-xs font-medium"
                                                                >
                                                                    {TRAVEL_STATUS_MAP[visit.accept_reject] ?? "Unknown"}
                                                                </Badge>

                                                            </div>

                                                        </div>

                                                    </div>
                                                ))}

                                            {/* ================= CUSTOMER TICKETS ================= */}
                                            {mode === "customers" &&
                                                Array.isArray(agent.ticket_data) &&
                                                agent.ticket_data.map((ticket: any) => (
                                                    <div
                                                        key={ticket.id}
                                                        className="flex gap-3 items-start rounded-lg  py-2 px-1 hover:bg-muted/40 transition"
                                                    >

                                                        {/* Ticket ID */}
                                                        <Badge
                                                            variant="secondary"
                                                            className="
                                                            shrink-0
                                                            font-semibold
                                                            text-xs
                                                            px-2.5 py-1
                                                            rounded-md
                                                            bg-primary/10
                                                            text-primary
                                                        "
                                                        >
                                                            #{ticket.id}
                                                        </Badge>

                                                        {/* Ticket Content */}
                                                        <div className="flex flex-col gap-1 text-sm flex-1">

                                                            {/* NAME */}
                                                            <p className="font-semibold text-foreground leading-snug">
                                                                {ticket.name}
                                                            </p>

                                                            {/* STATUS */}
                                                            <div className="flex items-center gap-2">

                                                                <span className="text-xs font-semibold text-muted-foreground">
                                                                    Status
                                                                </span>

                                                                <Badge
                                                                    variant="outline"
                                                                    className="text-xs font-medium"
                                                                >
                                                                    {ticket.ticket_status}
                                                                </Badge>

                                                            </div>

                                                        </div>

                                                    </div>
                                                ))}

                                        </div>
                                    </div>
                                )}
                            </Card>
                        )
                    }))}

                </div>

            </ScrollArea>

        </div>
    )
}