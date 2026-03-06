"use client";

import React, { useState, useCallback } from "react";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { IPhone } from "./iphone";

interface TrackHelpBackgroundPreviewProps {
  imageUrl: string;
  deviceType?: "phone" | "tablet";
  children?: React.ReactNode;
  wrapperClassName?: string;
}

/**
 * Track Help Pro App Background Preview Component
 * Displays background image with login form overlay in iPhone mockup
 * Opens full preview dialog when clicked
 */
export const TrackHelpBackgroundPreview = React.memo(
  ({
    imageUrl,
    deviceType = "phone",
    children,
    wrapperClassName = "",
  }: TrackHelpBackgroundPreviewProps) => {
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
              Background Preview
            </DialogTitle>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto space-y-3 sm:space-y-4">
              {/* Info banner */}
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded px-2 sm:px-3 py-1.5 sm:py-2 flex-shrink-0">
                <p className="text-[11px] sm:text-xs text-blue-900 dark:text-blue-100 font-medium text-center leading-tight">
                  Preview: How your background appears in the TrackHelp Pro app login screen
                </p>
              </div>

              {/* iPhone mockup with background and login form overlay */}
              <div className="flex justify-center py-3 sm:py-6">
                <div className="w-[200px] sm:w-[240px]">
                  <IPhone>
                    {/* Background image */}
                    <div
                      className="w-full h-full relative flex items-end justify-center p-1"
                      style={{
                        backgroundImage: `url(${imageUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    >
                      {/* Login form card overlay */}
                      <div className="w-full bg-gray-400/80 backdrop-blur-sm rounded-2xl p-3 sm:p-4 space-y-2 sm:space-y-3">
                        {/* Email or Phone Number field */}
                        <div>
                          <input
                            type="text"
                            placeholder="Email or Phone Number"
                            disabled
                            className="w-full bg-white text-gray-600 placeholder-gray-400 rounded-lg px-3 py-2 text-[10px] sm:text-xs outline-none cursor-default"
                          />
                        </div>

                        {/* Password field */}
                        <div className="relative">
                          <input
                            type="password"
                            placeholder="Password"
                            disabled
                            className="w-full bg-white text-gray-600 placeholder-gray-400 rounded-lg px-3 py-2 text-[10px] sm:text-xs outline-none cursor-default"
                          />
                          <svg
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-700"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path
                              fillRule="evenodd"
                              d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>

                        {/* Forgot Password link */}
                        <div className="text-right">
                          <a href="#" className="text-gray-700 text-[9px] sm:text-[10px] font-semibold hover:underline cursor-default">
                            Forgot Password?
                          </a>
                        </div>

                        {/* Sign In button */}
                        <button
                          disabled
                          className="w-full bg-black text-white rounded-lg py-2 text-[10px] sm:text-xs font-medium hover:bg-black/90 transition-colors cursor-default"
                        >
                          Sign In
                        </button>

                        {/* Bottom options */}
                        <div className="flex justify-between text-[8px] sm:text-[9px] font-medium pt-1 px-1">
                          <a href="#" className="text-gray-700 hover:underline cursor-default">
                            New User? Activate
                          </a>
                          <a href="#" className="text-gray-700 hover:underline cursor-default">
                            Login with OTP
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="absolute bottom-1 left-0 right-0 text-center">
                      <p className="text-[7px] sm:text-[8px] text-gray-300 font-medium">
                        Powered By GoDeskless
                      </p>
                    </div>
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

TrackHelpBackgroundPreview.displayName = "TrackHelpBackgroundPreview";
