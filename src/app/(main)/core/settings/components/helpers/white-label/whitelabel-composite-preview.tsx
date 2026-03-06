"use client";

import { forwardRef, useState } from "react";
import Image from "next/image";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  Settings,
  CircleHelp,
  Search,
  LayoutDashboard,
  CommandIcon,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Command } from "lucide-react";

interface WhitelabelCompositePreviewProps {
  imageUrl: string;
  wrapperClassName?: string;
  children?: React.ReactNode;
}

export const WhitelabelCompositePreview = forwardRef<
  HTMLDivElement,
  WhitelabelCompositePreviewProps
>(({ imageUrl, wrapperClassName }, ref) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <div ref={ref} className={cn("relative group cursor-pointer", wrapperClassName)}>
        {/* Thumbnail with hover overlay */}
        <div className="relative w-full h-full rounded-lg overflow-hidden">
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 z-10 cursor-pointer" onClick={() => setIsDialogOpen(true)}>
            <Eye className="size-5 text-white" />
            <span className="text-white text-xs font-semibold">Preview</span>
          </div>

          {/* Thumbnail preview - show actual logo or placeholder */}
          <div className="w-full h-full bg-gradient-to-b from-primary to-primary/90 rounded-lg overflow-hidden flex items-center justify-center">
            {imageUrl ? (
              <div className="relative w-full h-full">
                <Image
                  src={imageUrl}
                  alt="Brand Logo"
                  fill
                  className="object-contain p-2"
                  unoptimized
                />
              </div>
            ) : (
              <div className="text-primary-foreground text-center text-xs">
                <div className="mb-1">📋 Login</div>
                <div>📱 Sidebar</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full preview dialog with tabs */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="!max-w-[45vw] max-h-[98vh] overflow-y-auto">
          <Tabs defaultValue="login" className="w-full mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login Screen</TabsTrigger>
              <TabsTrigger value="sidebar">Sidebar</TabsTrigger>
            </TabsList>

            {/* LOGIN TAB */}
            <TabsContent value="login" className="mt-6">
              <div className="grid h-auto min-h-[500px] lg:grid-cols-2 overflow-y-auto rounded-lg border border-border">

                {/* LEFT — Login form panel */}
                <div className="relative flex h-full items-center justify-center order-1 px-4 sm:px-10 bg-background py-8">
                  {/* Top: Forgot password */}
                  <div className="absolute top-2 right-3 sm:top-4 sm:right-6 text-muted-foreground text-[10px] sm:text-xs">
                    <span className="text-foreground underline">Forgot password / Activate Account</span>
                    <span className="text-foreground font-normal"> ?</span>
                  </div>

                  {/* Center: Form */}
                  <div className="w-full max-w-[300px] space-y-3 sm:space-y-5 mt-2">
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
                        {imageUrl ? (
                          <Image
                            src={imageUrl}
                            alt="Brand logo"
                            fill
                            className="object-contain"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full bg-muted rounded flex items-center justify-center">
                            <span className="text-xs text-muted-foreground">Logo</span>
                          </div>
                        )}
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

                {/* RIGHT — Dark branding panel */}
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
            </TabsContent>

            {/* SIDEBAR TAB */}
            <TabsContent value="sidebar" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 p-4">
                {/* Sidebar */}
                <div className="lg:col-span-1">
                  <div className="bg-gradient-to-b from-primary to-primary/90 rounded-lg p-4 text-primary-foreground min-h-[600px] flex flex-col shadow-lg border border-primary/20">
                    {/* Header with logo */}
                    <div className="space-y-4 pb-4 border-b border-primary-foreground/20">
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-24 h-10 rounded-md bg-primary-foreground/10 flex items-center justify-center border border-primary-foreground/30 flex-shrink-0">
                          {imageUrl ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={imageUrl}
                                alt="Brand Logo"
                                fill
                                className="object-fill p-1"
                                unoptimized
                              />
                            </div>
                          ) : (
                            <CommandIcon className="size-5" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Navigation Items */}
                    <nav className="flex-1 space-y-2 py-4">
                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary-foreground/15 text-sm font-medium">
                        <LayoutDashboard className="size-4 flex-shrink-0" />
                        <span className="truncate">Dashboard</span>
                      </div>

                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-primary-foreground/70 text-sm hover:bg-primary-foreground/10 cursor-pointer transition-colors">
                        <CircleHelp className="size-4 flex-shrink-0" />
                        <span className="truncate">Support</span>
                      </div>

                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-primary-foreground/70 text-sm hover:bg-primary-foreground/10 cursor-pointer transition-colors">
                        <Search className="size-4 flex-shrink-0" />
                        <span className="truncate">Search</span>
                      </div>
                    </nav>

                    {/* Footer */}
                    <div className="space-y-2 border-t border-primary-foreground/20 pt-2">
                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-primary-foreground/70 text-sm hover:bg-primary-foreground/10 cursor-pointer transition-colors">
                        <Settings className="size-4 flex-shrink-0" />
                        <span className="truncate">Settings</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content Area */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <div className="bg-muted/50 rounded-lg p-6 border border-border">
                    <h2 className="text-2xl font-bold mb-2">Dashboard</h2>
                    <p className="text-muted-foreground mb-6">
                      Your white-label logo appears prominently in the sidebar header, helping users instantly recognize your brand while navigating the application.
                    </p>

                    {/* Mock content cards */}
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "Active Projects", value: "12" },
                        { label: "Team Members", value: "8" },
                        { label: "Tasks Completed", value: "234" },
                        { label: "Success Rate", value: "98%" },
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-white dark:bg-slate-900 rounded-lg border border-border p-4"
                        >
                          <p className="text-sm text-muted-foreground">{item.label}</p>
                          <p className="text-2xl font-bold mt-2">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-6 border border-border text-sm text-muted-foreground">
                    <p>
                      The sidebar maintains consistent branding throughout the application, creating a cohesive user experience that reinforces your company identity.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
});

WhitelabelCompositePreview.displayName = "WhitelabelCompositePreview";
