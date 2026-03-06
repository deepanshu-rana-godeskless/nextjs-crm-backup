"use client";

import React, { useState, useCallback } from "react";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IPhone } from "./iphone";

interface TrackHelpSplashPreviewProps {
  imageUrl: string;
  deviceType?: "phone" | "tablet"; // phone: 1179×2556px, tablet: 2360×1640px
  children?: React.ReactNode;
  wrapperClassName?: string;
}

/**
 * Track Help Pro App Splash Screen Preview Component
 * Displays splash screen image in iPhone mockup with hover overlay
 * Opens full preview dialog when clicked
 */
export const TrackHelpSplashPreview = React.memo(
  ({
    imageUrl,
    deviceType = "phone",
    children,
    wrapperClassName = "",
  }: TrackHelpSplashPreviewProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const handlePreviewClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setIsOpen(true);
    }, []);

    return (
      <>
        {/* Thumbnail with hover overlay */}
        <div
          className={`group relative cursor-pointer ${wrapperClassName}`}
          onClick={handlePreviewClick}
        >
          {children}

         {/* Smooth fade-in overlay on hover */}
          <div className="absolute inset-0 rounded-xl bg-black/50 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-250 pointer-events-none">
            <Eye className="h-5 w-5 text-white" />
            <span className="text-white text-[11px] font-semibold tracking-wide">Preview</span>
          </div>
        </div>

        {/* Preview Dialog */}
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="!max-w-sm !w-[95vw] p-3 sm:p-4 max-h-[95vh] overflow-y-auto flex flex-col">
            <DialogTitle className="text-sm sm:text-base font-semibold flex-shrink-0">
              Splash Screen Preview
            </DialogTitle>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4">
              {/* Info banner */}
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded px-2 sm:px-3 py-1.5 sm:py-2 flex-shrink-0">
                <p className="text-[11px] sm:text-xs text-blue-900 dark:text-blue-100 font-medium text-center leading-tight">
                  Preview: How your splash screen appears in the{" "}
                  {deviceType === "phone" ? "TrackHelp mobile app" : "tablet app"}
                </p>
              </div>

              {/* iPhone mockup with image background */}
              <div className="flex justify-center py-3 sm:py-6">
                <div className="w-[160px] sm:w-[240px]">
                  <IPhone>
                    <img
                      src={imageUrl}
                      alt="Splash Screen Preview"
                      className="w-full h-full object-cover"
                    />
                  </IPhone>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }
);

TrackHelpSplashPreview.displayName = "TrackHelpSplashPreview";
