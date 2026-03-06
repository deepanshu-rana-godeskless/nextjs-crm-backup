"use client";

import React, { useState, useCallback } from "react";
import { Eye, Command } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";

interface WhitelabelLogoPreviewProps {
  imageUrl: string;
  companyName?: string;
  /** The thumbnail element to wrap with hover-preview behaviour */
  children: React.ReactNode;
  /** Extra class names for the outer wrapper div */
  wrapperClassName?: string;
}

export const WhitelabelLogoPreview = React.memo(
  ({ imageUrl, companyName = "Company Name", children, wrapperClassName = "" }: WhitelabelLogoPreviewProps) => {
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
          aria-label="Preview login screen"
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

        {/* Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="!max-w-[1200px] !w-[90vw] p-0 overflow-hidden max-h-[95vh]">
            <DialogTitle className="sr-only">Login Screen Preview</DialogTitle>

            {/* Full login page replica — mirrors v2/layout.tsx + v2/login/page.tsx */}
            <div className="grid h-[600px] min-h-[500px] lg:grid-cols-2 overflow-y-auto">

              {/* LEFT — Login form panel */}
              <div className="relative flex h-full items-center justify-center order-1 px-4 sm:px-10">
                {/* Top: Forgot password */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-6 text-muted-foreground text-[10px] sm:text-xs">
                  <span className="text-foreground underline">Forgot password / Activate Account</span>
                  <span className="text-foreground font-normal"> ?</span>
                </div>

                {/* Center: Form */}
                <div className="w-full max-w-[300px] space-y-3 sm:space-y-5">
                  {/* Info note */}
                  <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md px-2 py-1.5 sm:px-3 sm:py-2 text-center">
                    <p className="text-[10px] sm:text-[11px] text-blue-900 dark:text-blue-100 font-medium">
                      This is a preview of how your uploaded logo will appear on the login screen
                    </p>
                  </div>

                  <div className="space-y-0.5 sm:space-y-1 text-center">
                    <h1 className="text-base sm:text-xl font-semibold">Login to your account</h1>
                    <p className="text-muted-foreground text-[10px] sm:text-xs">Please enter your details to login.</p>
                  </div>

                  {/* Whitelabel logo */}
                  <div className="flex justify-center">
                    <div className="relative h-[28px] sm:h-[38px] w-[105px] sm:w-[140px]">
                      <Image
                        src={imageUrl}
                        alt={companyName + " logo"}
                        fill
                        className="object-contain"
                        unoptimized
                      />
                    </div>
                  </div>

                  {/* Email field */}
                  <div className="space-y-0.5 sm:space-y-1">
                    <label className="text-[10px] sm:text-xs font-medium">Email Address</label>
                    <div className="px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md bg-background text-muted-foreground text-[10px] sm:text-xs">
                      you@example.com
                    </div>
                  </div>

                  {/* Password field */}
                  <div className="space-y-0.5 sm:space-y-1">
                    <label className="text-[10px] sm:text-xs font-medium">Password</label>
                    <div className="px-2 sm:px-3 py-1.5 sm:py-2 border rounded-md bg-background text-muted-foreground text-[10px] sm:text-xs">
                      ••••••••
                    </div>
                  </div>

                  {/* Login button */}
                  <div className="w-full px-3 sm:px-4 py-1.5 sm:py-2 bg-primary text-primary-foreground rounded-md text-center text-[10px] sm:text-sm font-medium cursor-default">
                    Login
                  </div>

                  <p className="text-[9px] sm:text-[10px] text-muted-foreground text-center leading-tight">
                    By clicking sign in, you agree to our{" "}
                    <span className="underline text-primary">Terms & Conditions</span>{" "}
                    and{" "}
                    <span className="underline text-primary">Privacy Policy</span>
                  </p>
                </div>

                {/* Bottom: copyright + lang */}
                <div className="absolute bottom-2 sm:bottom-4 flex w-full justify-between px-3 sm:px-6">
                  <span className="text-[8px] sm:text-[10px] text-muted-foreground">© 2026, GoDeskless Inc.</span>
                  <span className="text-[8px] sm:text-[10px] text-muted-foreground">🌐 ENG</span>
                </div>
              </div>

              {/* RIGHT — Dark branding panel, mirrors layout.tsx */}
              <div className="bg-primary relative order-2 hidden h-full rounded-r-lg lg:flex">
                {/* Top branding */}
                <div className="text-primary-foreground absolute top-8 space-y-1 px-8">
                  <Command className="size-7" />
                  <h1 className="text-xl font-medium">FieldLink CRM</h1>
                  <p className="text-xs">Connect, manage, and grow your field operations with FieldLink CRM.</p>
                </div>

                {/* Bottom sections */}
                <div className="absolute bottom-8 flex w-full justify-between px-8">
                  <div className="text-primary-foreground flex-1 space-y-1">
                    <h2 className="text-sm font-medium">Why FieldLink CRM?</h2>
                    <p className="text-xs">
                      Streamline field service management, enhance customer relationships, and drive operational excellence—all in one platform.
                    </p>
                  </div>
                  <Separator orientation="vertical" className="mx-3 !h-auto opacity-30" />
                  <div className="text-primary-foreground flex-1 space-y-1">
                    <h2 className="text-sm font-medium">Get Support</h2>
                    <p className="text-xs">
                      Access our help center, explore documentation, or reach out to GoDeskless Inc. for personalized assistance.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }
);

WhitelabelLogoPreview.displayName = "WhitelabelLogoPreview";
