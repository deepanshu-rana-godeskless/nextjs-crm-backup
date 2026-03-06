"use client";

import React from "react";

interface IPadProps {
  src?: string;
  children?: React.ReactNode;
  className?: string;
  orientation?: "portrait" | "landscape";
}

/**
 * iPad Air frame wrapper component
 * Displays content in a responsive iPad-style frame
 * Maintains 4:5.33 aspect ratio in portrait, 5.33:4 in landscape
 */
export const IPad = React.memo(({ src, children, className = "", orientation = "portrait" }: IPadProps) => {
  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Outer frame container - maintains aspect ratio */}
      <div
        className="relative w-full rounded-[2rem] border-[16px] border-gray-800 dark:border-gray-700 bg-gray-800 dark:bg-gray-900 overflow-hidden shadow-2xl"
        style={{
          aspectRatio: orientation === "landscape" ? "5.33 / 4" : "4 / 5.33",
        }}
      >
        {/* Top bezel with camera notch */}
        <div className={`absolute ${orientation === "landscape" ? "left-0 top-1/2 transform -translate-y-1/2 w-8 h-1/3" : "top-0 left-1/2 transform -translate-x-1/2 w-1/3 h-8"} bg-gray-800 dark:bg-gray-900 z-20`} />

        {/* Screen content area */}
        <div className="w-full h-full bg-background overflow-hidden flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
});

IPad.displayName = "IPad";
