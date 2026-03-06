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

type Entity = {
    id: number
    name: string
    role?: string
    location?: string
    avatar?: string
    skills?: string[]
    status?: string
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
                        <CardContent className="p-4 flex gap-3">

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
            <Tabs value={mode} onValueChange={setMode}>
                <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="agents">Field Agent</TabsTrigger>
                    <TabsTrigger value="customers">Customer</TabsTrigger>
                </TabsList>
            </Tabs>

        </div>

            {mode === "agents" && <div className="px-3 py-2 flex flex-col gap-4">

                <div className="flex gap-2 mt-2">

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 " />

                        <Input
                            placeholder={`Search agent`}
                            className="pl-9 h-9 rounded-lg bg-background border-border focus-visible:ring-1 focus-visible:ring-ring" value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {filterUI}

                    <Button
                        size="icon"
                        variant="outline"
                        onClick={onRefresh}
                    >
                        <RefreshCw className="h-4 w-4" />
                    </Button>

                </div>
            </div>}
            {/* LIST */}
            <ScrollArea className="flex-1 py-3 md:py-4 overflow-auto  px-3">
                {/* <ScrollArea className={`flex-1 py-3 md:py-4 overflow-auto px-3 pr-4`}> */}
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

                    ) : (agents.map((agent) => (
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
                                        ? "bg-purple-500"
                                        : agent.status === "available"
                                            ? "bg-emerald-500"
                                            : "bg-red-500"
                                    }
                                `}
                            />

                            <CardContent className="p-4 flex gap-4 items-center">

                                {/* Avatar */}
                                <Avatar className={`h-12 w-12 ring-2 
                                ${mode === "customers"
                                        ? "ring-purple-400"
                                        : agent.status === "available"
                                            ? "ring-emerald-400/50"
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

                                    {/* Skills */}
                                    {agent.skills && agent.skills.length > 0 && (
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

                            </CardContent>

                        </Card>
                    )))}

                </div>

            </ScrollArea>

        </div>
    )
}