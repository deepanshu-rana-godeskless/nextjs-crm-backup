"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, StickyNote } from "lucide-react";
import { getNotesPagination } from "../../../services"
import Image from "next/image";
import { TicketDetails } from "../../../../types/ticket";
import { formatToIST } from "@/lib/utils";
import { File, ImageIcon, VideoIcon } from "lucide-react";


interface NotesListProps {
    collapsed?: boolean;
    setCollapsed?: (v: boolean) => void;
    ticket: TicketDetails | null;
}

export default function NotesList({ collapsed, setCollapsed, ticket }: NotesListProps) {
    const [notes, setNotes] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [imgError, setImgError] = useState(false);

    // ==========================
    // FETCH PAGINATED NOTES
    // ==========================
    const fetchNotes = async (pageNumber = 1) => {
        console.log("TICKETSDETAILSSSSS ", ticket)
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            if (!token) return;

            const resp = await getNotesPagination(token, pageNumber, ticket?.id);

            if (resp !== null) {
                const newResults = resp.results || [];

                // ascending sort
                newResults.sort(
                    (a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
                );

                if (pageNumber === 1) {
                    setNotes(newResults);
                } else {
                    setNotes((prev) => [...newResults, ...prev]);
                }

                // FIXED pagination
                setTotalPages(resp.total_pages || 1);

                setPage(pageNumber);
            }
        } finally {
            setLoading(false);
        }
    };

    const getInitials = (name?: string) => {
        if (!name) return "";
        const parts = name.trim().split(" ");
        if (parts.length === 1) return parts[0][0].toUpperCase(); // single name
        return (parts[0][0] + parts[1][0]).toUpperCase();         // first + last
    };
    // Initial load + reload on ticket change
    useEffect(() => {
        if (ticket?.id) fetchNotes(1);
    }, [ticket?.id]);

    const loadMore = () => {
        if (page < totalPages) {
            fetchNotes(page + 1);
        }
    };
    const isImage = (name?: string) => {
        if (!name) return false;
        const exts = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg"];
        return exts.some(ext => name.toLowerCase().endsWith(ext));
    };

    return (
        <div className={`relative ${collapsed ? "h-160" : "h-160"} flex flex-col`}
        >
            {/* COLLAPSE BUTTON */}
            <button
                onClick={() => setCollapsed?.(!collapsed)}
                className="absolute -left-3 top-15 z-20 rounded-full bg-primary text-primary-foreground p-1 
                hover:opacity-90 shadow-lg transition"
            >
                {collapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>

            {/* HEADER */}
            {!collapsed && (
                <Tabs defaultValue="notes" className="w-full mb-2">
                    <div className="w-full flex justify-center">
                        <TabsList className="bg-transparent">
                            <TabsTrigger
                                value="notes"
                                className="px-4 py-2 text-sm font-medium rounded-md border border-primary bg-primary/10"
                            >
                                Notes
                            </TabsTrigger>
                        </TabsList>
                    </div>
                </Tabs>
            )}


            {/* COLLAPSED MINI CARD */}
            {collapsed && (
                <div
                    onClick={() => setCollapsed?.(false)}
                    className="w-full h-180 cursor-pointer rounded-xl bg-card shadow-md 
                    flex flex-col items-center justify-center gap-3 hover:bg-accent transition mt-10"
                >
                    <StickyNote className="h-6 w-6" />
                    <div className="w-6 h-1 rounded bg-primary/70" />
                </div>
            )}

            {/* EXPANDED CHAT VIEW */}
            {!collapsed && (
                <Card className="flex-1 h-full rounded-xl shadow-md">
                    <CardContent className="h-full p-4 flex flex-col">
                        {/* PAGINATION BUTTON */}
                        {!loading && page < totalPages && (
                            <button
                                onClick={loadMore}
                                className="mx-auto px-2 py-1.5 
                                           bg-primary text-primary-foreground 
                                           rounded-full shadow text-sm 
                                           flex items-center gap-2"
                            >
                                <span className="text-base leading-none">↑</span>
                                <span>Load more</span>
                            </button>



                        )}
                        {/* CHAT SCROLL AREA */}
                        <div className="flex-1 overflow-y-auto space-y-5 pr-2 [&::-webkit-scrollbar]:hidden">
                            {notes.length === 0 ? (
                                <div className="w-full text-center py-10 text-muted-foreground text-sm">
                                    No notes added
                                </div>
                            ) : (
                                notes.map((item) => {
                                    const isMine = item.user?.id === ticket?.assign_dispatcher?.id;

                                    return (
                                        <div
                                            key={item.id}
                                            className={`flex w-full ${isMine ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`flex flex-col max-w-[70%] ${isMine ? "items-end" : "items-start"}`}>

                                                {/* USER ROW */}
                                                <div className="flex items-center gap-1 mb-1">
                                                    {!imgError && item.user?.profile_picture ? (
                                                        <img
                                                            src={item.user?.profile_picture}
                                                            alt={item.user?.full_name}
                                                            className="w-6 h-6 rounded-full border object-cover"
                                                            onError={() => setImgError(true)}
                                                        />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full border bg-gray-300 text-xs font-semibold 
                    flex items-center justify-center uppercase">
                                                            {getInitials(item.user?.full_name)}
                                                        </div>
                                                    )}
                                                    <span className="text-xs text-muted-foreground font-medium">
                                                        {item.user?.full_name}
                                                    </span>
                                                </div>

                                                {/* CHAT BUBBLE */}
                                                <div
                                                    className={`
                        p-2 rounded-lg shadow-sm text-sm whitespace-pre-wrap
                        ${isMine
                                                            ? "bg-primary text-primary-foreground rounded-br-none"
                                                            : "bg-muted text-foreground rounded-bl-none"
                                                        }
                    `}
                                                >
                                                    {/* TEXT */}
                                                    {item.comment_text ? (
                                                        <p className="text-xs leading-relaxed">{item.comment_text}</p>
                                                    ) : item.attachment?.name ? (
                                                        <p className="text-xs leading-relaxed">{item.attachment.name}</p>
                                                    ) : null}


                                                    {/* IMAGE */}
                                                    {/* {item.attachment?.attachment && (
                                                    <div className="mt-2 max-w-[200px] rounded-md overflow-hidden border">
                                                        <img
                                                            src={item.attachment.attachment}
                                                            className="w-full h-auto object-contain"
                                                            loading="lazy"
                                                        />
                                                    </div>
                                                )} */}
                                                    {item.attachment?.attachment && (
                                                        <div className="mt-2 max-w-[200px] rounded-md overflow-hidden border p-2 flex items-center justify-center bg-card">

                                                            {/* IMAGE = 1 */}
                                                            {item.attachment.asset_type === 1 && (
                                                                <a
                                                                    href={item.attachment.attachment}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <img
                                                                        src={item.attachment.attachment}
                                                                        className="w-full h-auto object-contain"
                                                                        loading="lazy"
                                                                    />
                                                                </a>
                                                            )}

                                                            {/* VIDEO = 3 */}
                                                            {item.attachment.asset_type === 3 && (
                                                                <div className="flex flex-col items-center gap-2">
                                                                    <a
                                                                        href={item.attachment.attachment}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        <VideoIcon className="w-10 h-10 text-primary" />
                                                                    </a>
                                                                </div>
                                                            )}

                                                            {/* FILE = 4 (non-image doc/pdf/etc) — if you want only icon */}
                                                            {/* IMAGE TYPE (asset_type == 4 but name has image extension) */}
                                                            {item.attachment.asset_type === 4 && (
                                                                isImage(item.attachment.name) ? (
                                                                    // ✅ IMAGE PREVIEW
                                                                    <a
                                                                        href={item.attachment.attachment}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        <img
                                                                            src={item.attachment.attachment}
                                                                            className="w-full h-auto object-contain"
                                                                            loading="lazy"
                                                                        />
                                                                    </a>
                                                                ) : (
                                                                    // ✅ FILE ICON (PDF, XLSX, DOCX etc)
                                                                    <div className="flex flex-col items-center justify-center p-4">
                                                                        <a
                                                                            href={item.attachment.attachment}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                        >

                                                                            <File className="w-10 h-10 text-primary" />
                                                                        </a>
                                                                    </div>

                                                                )
                                                            )}
                                                        </div>
                                                    )}

                                                </div>

                                                {/* TIME */}
                                                <span className="text-[10px] text-muted-foreground mt-1">
                                                    {/* {new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} */}
                                                    {formatToIST(item.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}


                        </div>



                        {loading && (
                            <p className="text-center text-sm mt-2">Loading...</p>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
