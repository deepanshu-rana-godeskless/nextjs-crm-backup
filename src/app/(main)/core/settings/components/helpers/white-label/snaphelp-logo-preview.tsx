"use client";

import React, { useState, useCallback } from "react";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import Image from "next/image";
import { IPhone } from "./iphone";

interface SnapHelpLogoPreviewProps {
  imageUrl: string;
  companyName?: string;
  /** The thumbnail element to wrap with hover-preview behaviour */
  children: React.ReactNode;
  /** Extra class names for the outer wrapper div */
  wrapperClassName?: string;
}

export const SnapHelpLogoPreview = React.memo(
  ({ imageUrl, companyName = "Company Name", children, wrapperClassName = "" }: SnapHelpLogoPreviewProps) => {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const handlePreviewOpen = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setIsPreviewOpen(true);
    }, []);

    if (!imageUrl) {
      return <>{children}</>;
    }

    return (
      <>
        {/* Wrapper with hover overlay */}
        <div
          className={`group relative cursor-pointer ${wrapperClassName}`}
          onClick={handlePreviewOpen}
          role="button"
          tabIndex={0}
          aria-label="Preview SnapHelp mobile interface"
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") handlePreviewOpen(e as any);
          }}
        >
          {children}

          {/* Smooth fade-in overlay on hover */}
          <div className="absolute inset-0 rounded-xl bg-black/50 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-250 pointer-events-none">
            <Eye className="h-5 w-5 text-white" />
            <span className="text-white text-[11px] font-semibold tracking-wide">Preview</span>
          </div>
        </div>

        {/* Preview Dialog - Compact iPhone Size */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="!max-w-sm !w-[95vw] p-3 sm:p-4 max-h-[95vh] overflow-y-auto flex flex-col">
            <DialogTitle className="sr-only">SnapHelp Mobile Preview</DialogTitle>

            {/* Container for iPhone frame - actual compact iPhone SE size */}
            <div className="flex items-center justify-center py-2 sm:py-4 flex-shrink-0">
              <div className="w-[200px] sm:w-[240px]">
                {/* iPhone Frame - Fixed compact size */}
                <IPhone>
                  <div className="w-full h-full flex flex-col bg-background">
                    {/* Header - blue background with logo */}
                    <div className="bg-indigo-900 text-primary-foreground px-1.5 py-1.5 mt-6 flex items-center gap-1.5 flex-shrink-0">
                      <div className="relative w-8 h-8 flex-shrink-0">
                        <Image
                          src={imageUrl}
                          alt={companyName}
                          fill
                          className="object-contain"
                          unoptimized
                        />
                      </div>
                      <span className="text-primary-foreground font-semibold text-sm truncate">Mi-GoDeskless</span>
                    </div>

                    {/* Scrollable content area */}
                    <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 text-md">
                      {/* Info banner */}
                      <div className="bg-blue-50 border border-blue-200 rounded px-1.5 py-1 text-center">
                        <p className="text-[8px] text-blue-900 font-medium leading-tight">
                          Preview: How your logo appears in SnapHelp mobile app
                        </p>
                      </div>

                      {/* Greeting */}
                      <div className="bg-muted/40 rounded p-2">
                        <h2 className="font-semibold text-md">Hello Customer</h2>
                        <p className="text-[12px] text-muted-foreground mt-0.5">Ticket #: T-12345</p>
                      </div>

                      {/* Details */}
                      <div className="space-y-1 text-[10px]">
                        <div className="flex justify-between gap-1">
                          <span className="text-muted-foreground">Subject:</span>
                          <span className="font-medium text-right">Service Request</span>
                        </div>
                        <div className="flex justify-between gap-1">
                          <span className="text-muted-foreground">Priority:</span>
                          <span className="font-medium">High</span>
                        </div>
                        <div className="flex justify-between gap-1">
                          <span className="text-muted-foreground">Status:</span>
                          <span className="font-medium">Active</span>
                        </div>
                        <div className="flex justify-between gap-1">
                          <span className="text-muted-foreground">Date:</span>
                          <span className="font-medium">Mar 4, 2026</span>
                        </div>
                      </div>

                      {/* Contact section */}
                      <div className="border-t pt-1.5 mt-1.5 space-y-1.5">
                        <p className="text-[10px] font-medium">Contact our service team:</p>
                        
                        <div className="flex items-center gap-1.5 bg-muted/40 rounded p-1">
                          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-[10px] font-bold">SA</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-medium truncate">Service Advisor</p>
                            <p className="text-[10px] text-muted-foreground">Available</p>
                          </div>
                        </div>

                        <div className="flex gap-1 justify-center">
                          <button className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded border text-[10px] hover:bg-muted transition-colors">
                            <span className="text-sm">💬</span>
                            <span>Chat</span>
                          </button>
                          <button className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded border text-[10px] hover:bg-muted transition-colors">
                            <span className="text-sm">📞</span>
                            <span>Call</span>
                          </button>
                          <button className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded border text-[10px] hover:bg-muted transition-colors">
                            <span className="text-sm">📹</span>
                            <span>Video</span>
                          </button>
                        </div>
                      </div>

                      {/* Schedule section */}
                      <div className="border-t pt-1 mt-1">
                        <p className="text-[10px] text-center text-muted-foreground mb-1 leading-tight">
                          Click below to schedule the visit:
                        </p>
                        <button className="w-full bg-primary text-primary-foreground py-1 rounded text-[10px] font-medium hover:opacity-90 transition-opacity">
                          Schedule Visit
                        </button>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t px-2 py-1 flex-shrink-0 text-center">
                      <p className="text-[10px] text-muted-foreground leading-tight">
                        Powered by GoDeskless ©2026
                      </p>
                    </div>
                  </div>
                </IPhone>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }
);

SnapHelpLogoPreview.displayName = "SnapHelpLogoPreview";
