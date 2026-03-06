"use client";

import { Server } from "lucide-react";

export function ServerConfigHeader() {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 w-full py-2 px-1">
            {/* LEFT SIDE: Page Title */}
            <div className="flex items-center gap-3">
                <Server className="w-6 h-6 text-primary flex-shrink-0" />
                <div>
                    <h2 className="text-xl font-semibold text-foreground">
                        Server Configuration
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Configure server settings and system parameters
                    </p>
                </div>
            </div>
        </div>
    );
}
