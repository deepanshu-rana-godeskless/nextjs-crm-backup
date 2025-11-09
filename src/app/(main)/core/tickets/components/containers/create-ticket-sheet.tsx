"use client";
import * as React from "react";
import { Sheet } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface CreateTicketSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTicketSheet({ open, onOpenChange }: CreateTicketSheetProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60"
            aria-hidden="true"
          />

          <Sheet asChild open={open} onOpenChange={onOpenChange}>
            {/* ---- Sheet container ---- */}
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="
                fixed top-2 bottom-2 right-2 z-50
                w-full max-w-[95vw] sm:max-w-md lg:max-w-md
                bg-background rounded-lg shadow-xl
                flex flex-col overflow-hidden
              "
            >
              {/* Header */}
              <header className="flex items-center justify-between px-4 py-3 sm:px-4 sm:py-3 border-b">
                <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8 bg-primary/10">
                      <AvatarFallback className="bg-transparent">
                        <Ticket className="h-5 w-5 text-primary" />
                      </AvatarFallback>
                    </Avatar>
                  <span className="text-base sm:text-lg font-semibold">
                    Create New Ticket
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close"
                  onClick={() => onOpenChange(false)}
                  className="shrink-0"
                >
              <X className="h-7 w-7" />
                </Button>
              </header>

              {/* Main content (form) */}
              <section className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
                {/* Form fields will go here */}
              </section>

              {/* Footer */}
              <footer className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t bg-background">
                <Button
                  variant="outline"
                  className="flex-1 sm:flex-initial"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>

                <Button
                  variant="default"
                  disabled
                  className="flex-1 sm:flex-initial"
                >
                  Create
                </Button>
              </footer>
            </motion.div>
          </Sheet>
        </>
      )}
    </AnimatePresence>
  );
}