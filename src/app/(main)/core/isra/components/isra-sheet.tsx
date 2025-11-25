import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { IsraChatbotMain } from "./IsraChatbotMain";

export function IsraSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="!max-w-md w-full p-0 sm:p-0">
                <div className="flex flex-col h-full">
                    {/* Header */}
                    {/* <SheetHeader className="px-6 pt-6">
                        <SheetTitle>Ask ISRA</SheetTitle>
                    </SheetHeader> */}
                    {/* Main Content: Chatbot UI */}
                    <div className="flex-1 overflow-y-auto px-0 py-0">
                        <IsraChatbotMain />
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
