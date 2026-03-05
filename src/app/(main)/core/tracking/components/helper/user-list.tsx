"use client"

import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useState } from "react"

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
    setSearch: (v: string) => void
    setSelectedAgent: (agent: Entity) => void
    loading: boolean;
}

export default function UserList({
    agents,
    search,
    mode,
    setSearch,
    setSelectedAgent,
    loading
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
                    <Card key={i} className="border shadow-sm rounded-xl">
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
        <div className="w-[380px] border-r bg-muted/30 flex flex-col">

            {/* SEARCH */}
            <div className="p-4 border-b bg-background/80 backdrop-blur">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />

                    <Input
                        placeholder={`Search ${mode === "customers" ? "customer" : "agent"}...`}
                        className="pl-9 h-9 rounded-lg"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* LIST */}
            <ScrollArea className="flex-1 px-3 py-4 overflow-auto">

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
                            cursor-pointer
                            border
                            shadow-sm
                            hover:shadow-md
                            transition-all
                            hover:-translate-y-[1px]
                            rounded-xl
                            "
                        >

                            <CardContent className="p-4 flex gap-3">

                                {/* Avatar */}
                                <Avatar
                                    className={`h-10 w-10 ring-2 ${agent.status === "available"
                                        ? "ring-emerald-500"
                                        : "ring-red-500"
                                        }`}
                                >
                                        <AvatarImage
                                            src={agent.avatar}
                                            className="object-cover"
                                            alt={agent.name}
                                            // className="w-full h-full object-cover"
                                            onError={() => setImgError(true)}
                                        />
                                    
                                    <AvatarFallback>
                                        {getInitials(agent.name)}
                                    </AvatarFallback>
                                </Avatar>
                                {/* Content */}
                                <div className="flex-1 min-w-0">

                                    {/* Name */}
                                    <p className="font-medium text-sm leading-none truncate">
                                        {agent.name
                                            .toLowerCase()
                                            .split(" ")
                                            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                            .join(" ")}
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