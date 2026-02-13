// views/engage/customer-chat-view.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatToIST } from "@/lib/utils";
import { TicketDetails } from "../../../types/ticket-details";
import { VideoIcon, File, MessagesSquareIcon } from "lucide-react";
import { getAssetType } from "../../../lib/ticket-details-utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getSuggetion } from "../../../services";
import { Textarea } from "@/components/ui/textarea";

const formatDate = (dateStr: string) => {
  if (!dateStr) return "Invalid Date";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "Invalid Date";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
type Template = {
  id: number
  msg_text: string
}

type Props = {
  data?: {
    data?: {
      results?: Template[]
    }[]
  }
  isLoading?: boolean
}

export default function CustomerChatView({
  messages = [],
  ticket,
  loading,
  error,
  isLoadingMore,
  onLoadMore,
  hasMore,
  onSendMessage,
  setUploading,
  uploading,
  isOpen,
  selectedChannel,
  token,
  isClosedOrResolved,
  isFAChat,
}: {
  messages: any[];
  loading: boolean;
  ticket: TicketDetails | null;
  error: string | null;
  selectedChannel?: string;
  isLoadingMore: boolean;
  onLoadMore?: () => void;
  setUploading?: (uploading: boolean) => void;
  uploading?: boolean;
  hasMore?: boolean;
  onSendMessage?: (msg: string, file: any) => void;
  isOpen?: boolean;
  token: string | null;
  isClosedOrResolved?: boolean;
  isFAChat?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showScrollDown, setShowDownScroll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false)
  const [templates, setTemplates] = useState<Template[]>([])
  const FILE_EXTENSIONS = [
    "jpeg", "jpg", "png",
    "pdf",
    "mp4", "mov", "3gp", "mkv",
    "doc", "docx", "odt",
    "xls", "xlsx", "ods",
    "ppt", "pptx",
    "txt", "html",
    "crt",
  ];
  const ACCEPT_STRING = FILE_EXTENSIONS.map(ext => `.${ext}`).join(",");

  /// Reset input and file selection when channel changes
  useEffect(() => {
    setInputValue("");
    setSelectedFile(null);
    setOpen(false); // closes template popover if open
  }, [selectedChannel]);

  const fetchTemplates = async () => {
    try {
      const res = await getSuggetion(token ?? "", 1);
      setTemplates(res?.data?.[0]?.results || []);
    } catch (error) {
      console.error("Error fetching templates:", error);
    }
  }
  // Normalize messages (ensure message_text and created_at and stable _key)
  const normalized = messages.map((raw: any, idx: number) => {
    let msg =
      typeof raw === "object"
        ? raw?.message && typeof raw.message === "object"
          ? raw.message
          : raw
        : {};

    const text =
      msg?.message_text ??
      msg?.message ??
      msg?.body ??
      msg?.text ??
      "";
    const created_at = msg?.created_at ?? msg?.timestamp ?? new Date().toISOString();
    // preserve existing _key if present
    const _key = msg._key ?? msg.id ?? msg.uuid ?? `${created_at}-${idx}-${Math.random()}`;
    return {
      ...msg,
      message_text: typeof text === "string" ? text : String(text ?? ""),
      created_at,
      _key,
    };
  });

  // Group by date
  const grouped = normalized.reduce((acc: any, msg: any) => {
    const dateKey = formatDate(msg.created_at);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(msg);
    return acc;
  }, {});

  const dateKeys = Object.keys(grouped);

  // Auto-scroll: double requestAnimationFrame to let DOM update
  useEffect(() => {
    if (!containerRef.current) return;
    if (isLoadingMore) return;

    const el = containerRef.current;
    const isNearBottom = Math.abs(el.scrollHeight - el.clientHeight - el.scrollTop) < 140;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (isNearBottom) {
          el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
          setShowDownScroll(false);
        } else {
          setShowDownScroll(true);
        }
      });
    });
  }, [normalized.length, isLoadingMore]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 40;
    setShowDownScroll(!atBottom);
  }, []);

  const scrollToBottom = () => {
    const el = containerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });
  };

  const isImage = (name?: string) => {
    if (!name) return false;
    const exts = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg"];
    return exts.some(ext => name.toLowerCase().endsWith(ext));
  };

  const handleSend = () => {
    if (!inputValue.trim() && !selectedFile) return;

    onSendMessage?.(inputValue, selectedFile ?? undefined);
    setInputValue("");
    setSelectedFile(null);

    setTimeout(scrollToBottom, 60);
  };

  const getBubbleClasses = (isMe: boolean) =>
    isMe
      ? "bg-primary text-primary-foreground rounded-tr-lg rounded-bl-lg"
      : "bg-muted dark:bg-zinc-800 text-foreground rounded-tl-lg rounded-br-lg";

  const ChatShimmer = () => {
    return (
      <div className="absolute inset-0 flex flex-col justify-end gap-3 p-4 pointer-events-none">
        {Array.from({ length: 8 }).map((_, i) => {
          const isMe = i % 2 === 0;
          return (
            <div
              key={i}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div className="h-15 w-1/2 bg-muted animate-pulse rounded-xl" />
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <div className="flex-1 flex flex-col w-full overflow-x-hidden">
      <div
        ref={containerRef}
        id="chat-container"
        className="flex-1 overflow-y-auto space-y-4 py-1 px-3 relative"
        onScroll={handleScroll}
      >
        {hasMore && onLoadMore && !loading && (
          <div className="flex justify-center my-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onLoadMore?.();
              }}
              className="rounded-full px-3 py-1 flex items-center gap-1 shadow-sm"
            >
              ↑ Load more
            </Button>
          </div>
        )}

        {error && <p className="text-center text-red-500">{error}</p>}
        {!loading && !error && normalized.length === 0 && (
          <div className="flex justify-center items-center py-10">
            <p className="text-muted-foreground text-sm">No messages found</p>
          </div>
        )}

        {loading ? <ChatShimmer /> :
          (dateKeys.map((dateKey) => (
            <div key={dateKey}>
              <div className="flex justify-center my-2">
                <span className="px-3 py-1 text-xs bg-muted rounded-full text-muted-foreground">
                  {dateKey}
                </span>
              </div>

              {grouped[dateKey].map((msg: any) => {
                const text = msg.message_text ?? "";
                const isMe = (msg.sender_role === "Dispatcher") || (msg?.receiver === ticket?.requester_id) || (msg.receiver_name === "Desktop Agent") || (msg.sender?.role === "Admin Staff") || (msg.sender?.role === "Dispatcher") || (msg.sender?.role === "Admin") || (msg?.sender_name === "Normal User") || (msg?.sender_name === "Mobile Agent");

                return (
                  <div
                    key={msg._key}
                    className={`flex w-full ${isMe ? "justify-end" : "justify-start"} mb-3`}
                  >
                    <div className={`flex flex-col ${isMe ? "items-end" : "items-start"} gap-1`}>
                      <p className={`text-xs ${isMe ? "text-right" : "text-left"}`}>
                        {isMe
                          ? ticket?.assign_dispatcher?.full_name ?? msg.reciever?.full_name
                          : isFAChat ? msg?.sender.full_name ?? msg.receiver_name : ticket?.requester_name ?? msg.receiver?.full_name}
                      </p>

                      <div
                        className={`${getBubbleClasses(isMe)} inline-block px-3 py-2 rounded-xl text-sm break-words [overflow-wrap:anywhere] ${text.length > 60 ? "max-w-[60%]" : ""
                          }`}
                      >
                        {text}
                        {msg.attachment && (
                          <div className="mt-2 space-y-1">
                            {msg.attachment?.attachment && (
                              <div className="mt-2 max-w-[200px] rounded-md overflow-hidden border p-2 flex items-center justify-center bg-card">

                                {/* IMAGE = 1 */}
                                {msg.attachment.asset_type === 1 && (
                                  <a
                                    href={msg.attachment.attachment}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <img
                                      src={msg.attachment.attachment}
                                      className="w-full h-auto object-contain"
                                      loading="lazy"
                                    />
                                  </a>
                                )}

                                {/* VIDEO = 3 */}
                                {msg.attachment.asset_type === 3 && (
                                  <div className="flex flex-col items-center gap-2">
                                    <a
                                      href={msg.attachment.attachment}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <VideoIcon className="w-50 h-40  text-primary" />
                                    </a>
                                  </div>
                                )}

                                {/* FILE = 4 (non-image doc/pdf/etc) — if you want only icon */}
                                {/* IMAGE TYPE (asset_type == 4 but name has image extension) */}
                                {msg.attachment.asset_type === 4 && (
                                  isImage(msg.attachment.name) ? (
                                    // ✅ IMAGE PREVIEW
                                    <a
                                      href={msg.attachment.attachment}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <img
                                        src={msg.attachment.attachment}
                                        className="w-full h-auto object-contain"
                                        loading="lazy"
                                      />
                                    </a>
                                  ) : (
                                    // ✅ FILE ICON (PDF, XLSX, DOCX etc)
                                    <div className="flex flex-col items-center justify-center p-4">
                                      <a
                                        href={msg.attachment.attachment}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >

                                        <File className="w-50 h-40 text-primary" />
                                      </a>
                                    </div>

                                  )
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <p className="text-[10px] text-muted-foreground">
                        {formatToIST(msg.created_at)}
                      </p>
                    </div>
                  </div>
                );
              }
              )}

            </div>
          )))
        }
      </div>

      {showScrollDown && !loading && (
        <Button onClick={scrollToBottom} size="sm" className="mx-auto my-2 px-3 py-1 rounded-full bg-primary text-primary-foreground shadow">
          ↓
        </Button>
      )}

      {isClosedOrResolved && (
        <div className="border-t p-3 flex flex-wrap items-center gap-2 w-full">

          {/* hidden input for file selection */}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept={ACCEPT_STRING}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              const ext = file.name.split(".").pop()?.toLowerCase();

              if (!ext || !FILE_EXTENSIONS.includes(ext)) {
                alert("Unsupported file format");
                e.target.value = ""; // reset input
                return;
              }

              setSelectedFile(file);
            }}
          />

          {/* Input wrapper – takes full row on tiny screens, shares row on larger */}
          <div className="relative flex-1 min-w-[180px]">
            <Textarea
              placeholder="Write Message"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault(); // ⛔ stop new line
                  handleSend();       // ✅ same logic as button
                }
              }}
              className={`
              w-full resize-none border shadow-none text-sm
              leading-5
              max-h-[7.5rem]  /* ≈ 5 lines */
              min-h-[2.5rem]
              ${selectedFile ? "pr-20" : "pr-3"}
            `}
            />

            {/* File preview inside input */}
            {selectedFile && (
              <div
                className="
          absolute right-2 top-1/2 -translate-y-1/2
          flex items-center gap-1
          bg-muted px-2 py-1 rounded-md border shadow-sm
          max-w-[50%] sm:max-w-[180px]
        "
              >
                {getAssetType(selectedFile) === 1 ? (
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    className="w-5 h-5 object-cover rounded"
                  />
                ) : getAssetType(selectedFile) === 3 ? (
                  <span className="text-sm">🎬</span>
                ) : (
                  <span className="text-sm">📄</span>
                )}

                <button
                  className="text-[10px] bg-zinc-800 text-white rounded-full px-1 leading-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Attach button */}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => fileInputRef.current?.click()}
          >
            📎
          </Button>

          {/* Send button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSend}
          >
            <span className={uploading ? "hourglass-rotate" : ""}>
              {uploading ? "⏳" : "➤"}
            </span>
          </Button>

          {/* Extra button (chat icon) */}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={() => fetchTemplates()}   // ✅ call API first

              >
                <MessagesSquareIcon />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              side="right"
              align="center"
              sideOffset={6}
              className="w-80 max-h-64 p-2 overflow-y-auto"
            >
              {templates.length === 0 ? (
                <p className="text-sm text-muted-foreground px-2 py-1">
                  No suggestion found
                </p>
              ) : (
                <div className="flex flex-col gap-1">
                  {templates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      className="
                        w-full text-left
                        rounded-lg border
                        px-3 py-2
                        text-sm
                        bg-background
                        hover:bg-muted
                        hover:border-primary/40
                        transition
                      "
                      onClick={() => {
                        setInputValue(tpl.msg_text)
                        setOpen(false)
                      }}
                    >
                      {tpl.msg_text}
                    </button>
                  ))}
                </div>
              )}
            </PopoverContent>
          </Popover>
        </div>)}

    </div>
  );



}
