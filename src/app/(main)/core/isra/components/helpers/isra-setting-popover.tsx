import React, { useState } from "react";
import { SlidersHorizontal, Search, Globe, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

export function IsraSettingsPopover() {
    const [isOpen, setIsOpen] = useState(false);
    const [deepResearch, setDeepResearch] = useState(false);
    const [includeWeb, setIncludeWeb] = useState(false);
    const [searchCompany, setSearchCompany] = useState(true);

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
                        <Switch checked={deepResearch} onCheckedChange={setDeepResearch} />
                    </div>

                    {/* Include web results */}
                    <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                                <Globe className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                                <div className="text-sm font-medium">Include web results</div>
                            </div>
                        </div>
                        <Switch checked={includeWeb} onCheckedChange={setIncludeWeb} />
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
                        <Switch checked={searchCompany} onCheckedChange={setSearchCompany} />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
