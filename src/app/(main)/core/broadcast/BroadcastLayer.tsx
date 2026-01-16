import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import BroadcastPage from "./BroadcastPage";

export function BroadcastLayer({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="!max-w-md w-full p-0 sm:p-0">
                <div className="flex flex-col h-full">
                    {/* Header: always visible */}
                    <SheetHeader className="px-6 pt-3 flex items-center gap-2">
                        <SheetTitle className="flex items-center gap-2">
                            <>Broadcast Messages</>
                        </SheetTitle>
                    </SheetHeader>
                    <div className="flex-1 overflow-hidden">
                        <BroadcastPage />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
