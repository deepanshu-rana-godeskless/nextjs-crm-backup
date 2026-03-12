"use client";

import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import {
  PaymentOn,
  PaymentStep,
} from "@/app/(main)/core/settings/types/payment-settings";
import { shouldDisableRemainingOption } from "@/app/(main)/core/settings/lib/payment-utils";

interface PaymentStructureProps {
  paymentOn: PaymentOn;
  fullPayment: PaymentStep;
  advanced: PaymentStep;
  remaining: PaymentStep;
  onConditionChange: (option: string) => void;
  disabled?: boolean;
}

/* ----------------------------- Small UI Pieces ---------------------------- */

const InfoTooltip = ({ text }: { text: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <span className="flex h-6 w-6 items-center justify-center cursor-pointer hover:bg-primary/10 transition-colors">
        <Info className="h-4 w-4 text-primary/70" />
      </span>
    </TooltipTrigger>
    <TooltipContent
      side="top"
      className="max-w-s text-xs leading-relaxed"
    >
      {text}
    </TooltipContent>
  </Tooltip>
);

const OptionItem = ({
  label,
  checked,
  optionKey,
  isDisabled = false,
  disabled = false,
  onConditionChange,
}: {
  label: string;
  checked: boolean;
  optionKey: string;
  isDisabled?: boolean;
  disabled?: boolean;
  onConditionChange: (key: string) => void;
}) => (
  <label
    className={cn(
      "group flex items-center justify-between py-2.5 transition-colors",
      (disabled || isDisabled) && "opacity-50 cursor-not-allowed"
    )}
  >
    <div className="flex items-center gap-3">
      <span className="text-sm">{label}</span>
    </div>

    <Switch
      checked={checked}
      onCheckedChange={() =>
        !disabled && !isDisabled && onConditionChange(optionKey)
      }
      disabled={disabled || isDisabled}
      className="scale-90 data-[state=checked]:bg-primary"
    />
  </label>
);

const SectionBadge = ({ label }: { label: string }) => (
  <div className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-semibold bg-primary/10 dark:bg-primary/20 text-foreground">
    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
    {label}
  </div>
);

/* ----------------------------- Main Component ------------------------------ */

const PaymentStructure = ({
  paymentOn,
  fullPayment,
  advanced,
  remaining,
  onConditionChange,
  disabled = false,
}: PaymentStructureProps) => {
 
  const checkFullPaymentBeforeCompleting = (): boolean => {
    // If payment_on is "Ticket" AND before_work_order_create is true
    // Then return false (unchecked)
    // Otherwise return the actual value
    if (paymentOn === "Ticket" && fullPayment.before_work_order_create) {
      return false;
    }
    return fullPayment.before_work_order_close;
  };

  const isRemainingDisabled = (stepKey: keyof PaymentStep) =>
    shouldDisableRemainingOption(stepKey, {
      payments_enabled: true,
      payment_gateway: "Stripe",
      payment_on: paymentOn,
      payment_link_expiry_time: 24,
      full_payment: fullPayment,
      advanced,
      remaining,
      payment_credentials: {
        currency_supported: "USD",
        gateway_name: "Stripe",
      },
    });

  return (
    <Card className="shadow-sm flex flex-col min-h-[560px] max-h-[560px]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">Payment Structure</CardTitle>
        <CardDescription className="text-xs">
          Configure{" "}
          <span className="font-medium text-foreground">full</span> or{" "}
          <span className="font-medium text-foreground">partial</span> payment
          collection
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto">

        <TooltipProvider delayDuration={150}>
          {/* Full Payment */}
          <div className="mb-5">
            <SectionBadge label="Full Payment" />
            <p className="ml-1 mb-2 mt-2 text-xs text-muted-foreground">
              The level/state at which payment needs to be collected
            </p>

            <div className="ml-1 border-l-2 pl-4">
              {/* Show "Before Assigning Work" only for Ticket */}
              {paymentOn === "Ticket" && (
                <OptionItem
                  label="Before Assigning the Work Order"
                  checked={fullPayment.before_work_order_create}
                  optionKey="before_work_order_create_full_payment"
                  disabled={disabled}
                  onConditionChange={onConditionChange}
                />
              )}

              {/* Always show "Before Completing Work" */}
              <OptionItem
                label="Before Completing the Work"
                checked={checkFullPaymentBeforeCompleting()}
                optionKey="before_work_order_close_full_payment"
                disabled={disabled}
                onConditionChange={onConditionChange}
              />
            </div>
          </div>

          <div className="my-6 border-t border-border" />

          {/* Partial Payment */}
          <div>
            <SectionBadge label="Partial Payment" />
            <p className="ml-1 mb-3 mt-2 text-xs text-muted-foreground">
              Payment will be collected in two parts
            </p>

            <div className="ml-1 border-l-2 pl-4">
              {/* Advance */}
              <div className="mb-3">
                <div className="mb-2 flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-amber-100 dark:bg-amber-500/20 text-foreground">
                    Advance
                  </span>
                  <InfoTooltip text="Advance payment is collected before work starts at customer location." />
                </div>

                {/* For Ticket: show "Before Assigning Work" */}
                {paymentOn === "Ticket" ? (
                  <OptionItem
                    label="Before Assigning the Work Order"
                    checked={advanced.before_work_order_create}
                    optionKey="before_work_order_create_advanced"
                    disabled={disabled}
                    onConditionChange={onConditionChange}
                  />
                ) : (
                  /* For Work Order: show "Before Initiating Work at Customer Location" */
                  <OptionItem
                    label="Before Initiating the Work at Customer Location"
                    checked={advanced.before_start_work}
                    optionKey="before_start_work_advanced"
                    disabled={disabled}
                    onConditionChange={onConditionChange}
                  />
                )}
              </div>

              {/* Remaining */}
              <div>
                <div className="mb-2 mt-4 flex items-center gap-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-500/20 text-foreground">
                    Remaining
                  </span>
                  <InfoTooltip text="Remaining payment is collected before or after completing the work." />
                </div>

                <OptionItem
                  label="Before Completing the Work"
                  checked={remaining.before_work_order_close}
                  optionKey="before_work_order_close_remaining"
                  isDisabled={isRemainingDisabled("before_work_order_close")}
                  disabled={disabled}
                  onConditionChange={onConditionChange}
                />
              </div>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
};

export default PaymentStructure;