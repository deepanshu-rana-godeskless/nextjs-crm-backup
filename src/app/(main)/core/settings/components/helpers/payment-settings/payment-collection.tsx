"use client";

import { cn } from "@/lib/utils";
import { Ticket, Wrench, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";

import type { PaymentOn } from "@/app/(main)/core/settings/types/payment-settings";

interface PaymentCollectionMethodProps {
  selected: PaymentOn;
  onSelect: (method: PaymentOn) => void;
  disabled?: boolean;
}

const PAYMENT_OPTIONS = [
  {
    value: "Ticket" as PaymentOn,
    label: "Ticket",
    icon: Ticket,
    description: "Payment will be collected against the ticket.",
  },
  {
    value: "Work Order" as PaymentOn,
    label: "Work Order",
    icon: Wrench,
    description: "Payment will be collected against the individual work order.",
  },
];

const PaymentCollectionMethod = ({
  selected,
  onSelect,
  disabled = false,
}: PaymentCollectionMethodProps) => {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Payment Collection Method</CardTitle>
        <CardDescription className="text-xs">
          Choose how payment should be collected
        </CardDescription>
      </CardHeader>

      <CardContent>
        <TooltipProvider delayDuration={150}>
          <RadioGroup
            value={selected}
            onValueChange={(value) => !disabled && onSelect(value as PaymentOn)}
            className="flex flex-wrap gap-7"
          >
            {PAYMENT_OPTIONS.map(({ value, label, icon: Icon, description }) => {
              const active = selected === value;

              return (
                <Tooltip key={value}>
                  <TooltipTrigger asChild>
                    <label
                      htmlFor={value}
                      className={cn(
                        "group flex cursor-pointer items-center gap-3 rounded-full px-3 py-2 text-base font-medium transition-all",
                        "focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2",
                        disabled && "cursor-not-allowed opacity-50",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "border border-dashed border-muted-foreground/40 text-muted-foreground hover:border-primary hover:text-foreground"
                      )}
                    >
                      {/* Hidden Radio */}
                      <RadioGroupItem
                        id={value}
                        value={value}
                        disabled={disabled}
                        className="sr-only"
                      />

                      {/* Custom Indicator */}
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors",
                          active
                            ? "border-primary-foreground"
                            : "border-muted-foreground/50 group-hover:border-primary"
                        )}
                      >
                        {active && (
                          <span className="h-2.5 w-2.5 rounded-full bg-primary-foreground" />
                        )}
                      </span>

                      <Icon className="h-5 w-5" />
                      {label}

                      <span
                        className={cn(
                          "ml-2 flex h-6 w-6 items-center justify-center rounded-full",
                          active
                            ? "text-primary-foreground/70"
                            : "text-primary/60"
                        )}
                      >
                        <Info className="h-4 w-4" />
                      </span>
                    </label>
                  </TooltipTrigger>

                  <TooltipContent
                    side="bottom"
                    align="center"
                    className="max-w-xs text-xs leading-relaxed"
                  >
                    {description}
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </RadioGroup>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
};

export default PaymentCollectionMethod;
