import { MessageSquare } from "lucide-react";
import React from "react";

export function PromptCard({ text, onClick }: { text: string; onClick?: () => void }) {
    return (
        <button
            className="flex items-center gap-2 rounded-lg border px-4 py-2 bg-background hover:bg-muted transition text-left w-full"
            onClick={onClick}
            type="button"
        >
            <MessageSquare className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-foreground">{text}</span>
        </button>
    );
}
