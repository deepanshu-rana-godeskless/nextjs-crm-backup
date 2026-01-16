"use client";

import { ArrowLeft, Check, Eye, SendHorizonal, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useEffect, useMemo, useState } from "react";
import { getMessageRead } from "../services/index";
import {formatToIST} from "@/lib/utils";

export function MessageInfo({
    msg,
    onBack,
}: {
    msg: any;
    onBack: () => void;
}) {
    const [data, setData] = useState<any[]>([]);
    const [showAllGroups, setShowAllGroups] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token") ?? "";
        getMessageRead(msg.id, token).then(res => setData(res.data || []));
    }, [msg.id]);

    /* ---------- GROUPS (from message) ---------- */
    const groupNames: string[] =
        msg.receiver_groups?.map((g: any) => g.name) ?? [];

    const visibleGroups = showAllGroups ? groupNames : groupNames.slice(0, 6);

    /* ---------- READ / DELIVERED ---------- */
    const readBy = useMemo(
        () =>
            data
                .flatMap(g =>
                    g.read_by.map((u: any) => ({
                        ...u,
                        group: g.group_name,
                    }))
                )
                .sort((a, b) =>
                    a.user__full_name.localeCompare(b.user__full_name)
                ),
        [data]
    );

    const deliveredTo = useMemo(
        () =>
            data
                .flatMap(g =>
                    g.sent_to.map((u: any) => ({
                        ...u,
                        group: g.group_name,
                    }))
                )
                .sort((a, b) =>
                    a.user__full_name.localeCompare(b.user__full_name)
                ),
        [data]
    );

    return (
        <div className="h-full flex flex-col bg-background">
            {/* ---------- Header ---------- */}
            <div className="flex items-center gap-2 px-4 py-3 border-b">
                <Button variant="ghost" size="icon" onClick={onBack}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h2 className="font-semibold text-sm">Message Info</h2>
            </div>

            {/* ---------- Message Card ---------- */}
            <div className="px-4 py-3">
                <div className="w-full max-w-full">
                    {/* MESSAGE CARD */}
                    <div
                        className="
      rounded-2xl
      border
      bg-card
      bg-muted
      px-4 py-3
      shadow-sm
    "
                    >
                        {/* Message */}
                        <p className="text-sm leading-snug text-foreground">
                            {msg.message_text}
                        </p>

                        {/* Groups */}
                        {groupNames.length > 0 && (
                            <div className="mt-2 flex items-start gap-2">
                                <SendHorizonal style={{ transform: 'rotate(320deg)' }} className="h-4 w-4 mt-[3px] shrink-0 text-muted-foreground" />

                                <div className="flex flex-wrap gap-0">
                                    {visibleGroups.map(name => (
                                        <span
                                            key={name}
                                            className="
                                            rounded-full
                                            bg-muted
                                            px-1 py-1
                                            text-xs
                                            text-muted-foreground
                                            leading-none
                                        "
                                        >
                                            {name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Read more / less */}
                        {groupNames.length > 6 && (
                            <button
                                onClick={() => setShowAllGroups(v => !v)}
                                className="
                                    mt-1
                                    flex items-center
                                    gap-1
                                    text-xs
                                    text-muted-foreground
                                    hover:text-foreground
                                    "
                            >
                                {showAllGroups ? (
                                    <>
                                        Read less <ChevronUp className="h-3 w-3" />
                                    </>
                                ) : (
                                    <>
                                        Read more <ChevronDown className="h-3 w-3" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* TIMESTAMP (OUTSIDE CARD) */}
                    <div className="mt-1 text-xs text-muted-foreground text-right pr-2">
                        {formatToIST(msg.created_at)}
                    </div>
                </div>


            </div>

            <Separator />

            {/* ---------- Lists ---------- */}
            <div className="flex-1 overflow-y-auto">
                <InfoSection
                    title="Read by"
                    icon={<Eye className="h-4 w-4" />}
                    items={readBy}
                />

                <Separator />

                <InfoSection
                    title="Delivered to"
                    icon={<Check className="h-4 w-4" />}
                    items={deliveredTo}
                />
            </div>
        </div>
    );
}

/* ===================== */
/* Section Component     */
/* ===================== */

function InfoSection({
    title,
    icon,
    items,
}: {
    title: string;
    icon: React.ReactNode;
    items: any[];
}) {
    return (
        <div className="px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-medium mb-2">
                {icon}
                {title}
                <span className="text-xs text-muted-foreground">
                    ({items.length})
                </span>
            </div>

            {items.length === 0 && (
                <div className="text-xs text-muted-foreground">No users</div>
            )}

            <div className="divide-y">
                {items.map((u, i) => (
                    <div
                        key={`${u.user_id}-${i}`}
                        className="flex justify-between py-2 text-sm"
                    >
                        <span>{u.user__full_name}</span>
                        <span className="text-xs text-muted-foreground">
                            {u.group}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
