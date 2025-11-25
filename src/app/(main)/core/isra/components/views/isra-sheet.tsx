import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { IsraChatbotMain } from "../containers/isra-chatbot-main";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

export function IsraSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="!max-w-md w-full p-0 sm:p-0">
                <div className="flex flex-col h-full">
                    {/* Header: always visible */}
                    <SheetHeader className="px-6 pt-3 flex items-center gap-2">
                        <SheetTitle className="flex items-center gap-2">
                            {/* Beta badge with ISRA logo */}
                            <Badge variant="dotted" aria-label="Beta version" className="flex items-center gap-1">
                                <Image
                                    src="/fieldlink/assets/gd-isra-blue.svg"
                                    alt="fieldlink"
                                    width={20}
                                    height={20}
                                />
                                Beta Version
                            </Badge>
                        </SheetTitle>
                    </SheetHeader>
                    <div className="flex-1 overflow-hidden">
                        <IsraChatbotMain />
                    </div>
                </div> 
            </SheetContent>
        </Sheet>
    );
}

