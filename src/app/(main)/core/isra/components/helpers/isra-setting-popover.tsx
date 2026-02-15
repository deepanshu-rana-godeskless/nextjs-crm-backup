import React, { useState } from "react";
import { SlidersHorizontal, Search, Globe, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export function IsraSettingsPopover({
    mode,
    setMode,
}: {
    mode: "ai" | "rag" | "tools";
    setMode: (mode: "ai" | "rag" | "tools") => void;
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <button type="button" className="flex items-center justify-center">
                    <SlidersHorizontal className="w-5 h-5 text-foreground hover:text-foreground transition-colors" />
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="end">
                <div className="p-3 space-y-3">
                    {/* Deep research */}
                    <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                                <Search className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                                <div className="text-sm font-medium">Deep research</div>
                            </div>
                        </div>
                        <Switch
                            checked={mode === "ai"}
                            onCheckedChange={() => setMode("ai")}
                        />
                    </div>

                    {/* Include web results */}
                    <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                                <Globe className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                                <div className="text-sm font-medium">Agentic Search</div>
                            </div>
                        </div>
                        <Switch
                            checked={mode === "rag"}
                            onCheckedChange={() => setMode("rag")}
                        />

                    </div>

                    {/* Search company knowledge */}
                    <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                                <Building className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                                <div className="text-sm font-medium">Search company knowledge</div>
                            </div>
                        </div>
                        <Switch
                            checked={mode === "tools"}
                            onCheckedChange={() => setMode("tools")}
                        />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}