"use client";

import React from "react";

interface IPhoneProps {
  src?: string;
  children?: React.ReactNode;
  className?: string;
}

/**
 * iPhone frame wrapper component
 * Displays content in a responsive iPhone-style frame
 * Maintains 433/882 aspect ratio as per specifications
 */
export const IPhone = React.memo(({ src, children, className = "" }: IPhoneProps) => {
  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* Outer frame container - maintains aspect ratio */}
      <div className="relative w-full rounded-[2.5rem] border-[12px] border-black dark:border-gray-700 bg-black dark:bg-gray-900 overflow-hidden shadow-2xl dark:shadow-2xl"
        style={{
          aspectRatio: "433 / 882",
        }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[180px] h-7 bg-black dark:bg-gray-900 rounded-b-3xl z-20" />

        {/* Screen content area */}
        <div className="w-full h-full bg-background overflow-hidden flex flex-col">
          {children}
        </div>
      </div>
    </div>
  );
});

IPhone.displayName = "IPhone";
