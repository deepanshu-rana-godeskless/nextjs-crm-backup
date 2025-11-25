import React from "react";

export function ContextTag({ label, icon }: { label: string; icon?: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
            {icon}
            {label}
        </span>
    );
}
