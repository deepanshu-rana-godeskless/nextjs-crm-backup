"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff, Shield, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Currency,
  PaymentGateway as PaymentGatewayType,
  SupportedGateway,
} from "@/app/(main)/core/settings/types/payment-settings";

interface PaymentGatewayProps {
  selectedGateway: PaymentGatewayType;
  gateways: SupportedGateway[];
  selectedCurrency: Currency;
  availableCurrencies: Currency[];
  selectedDuration: string;
  availableDurations: string[];
  apiKey: string;
  encryptedApiKey: string;
  isApiKeyAvailable: boolean;
  isApiKeyChecked: boolean;
  isValidApi: boolean;
  onGatewayChange: (gateway: PaymentGatewayType) => void;
  onCurrencyChange: (currency: Currency) => void;
  onDurationChange: (duration: string) => void;
  onApiKeyChange: (key: string) => void;
  onTestApiKey: () => void;
  onEditApiKey: () => void;
  onCancelApiKey: () => void;
  disabled?: boolean;
  isTestingKey?: boolean;
}

const CURRENCY_NAMES: Record<Currency, string> = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  INR: "Indian Rupee",
};

const PaymentGateway = ({
  selectedGateway,
  gateways,
  selectedCurrency,
  availableCurrencies,
  selectedDuration,
  availableDurations,
  apiKey,
  encryptedApiKey,
  isApiKeyAvailable,
  isApiKeyChecked,
  isValidApi,
  onGatewayChange,
  onCurrencyChange,
  onDurationChange,
  onApiKeyChange,
  onTestApiKey,
  onEditApiKey,
  onCancelApiKey,
  disabled = false,
  isTestingKey = false,
}: PaymentGatewayProps) => {
  const [showApiKey, setShowApiKey] = useState(false);

  const isEditingKey = !isApiKeyAvailable || (!isApiKeyChecked && !isValidApi);
  const displayValue = isEditingKey ? apiKey : encryptedApiKey;
  const isInputDisabled = disabled || (isApiKeyAvailable && !isEditingKey);

  const renderApiKeyButtons = () => {
    if (isApiKeyChecked && isValidApi && encryptedApiKey) {
      return (
        <Button
          variant="outline"
          size="sm"
          className="h-8 text-xs"
          onClick={onEditApiKey}
          disabled={disabled}
          type="button"
        >
          Edit
        </Button>
      );
    }

    if (!isApiKeyChecked && !isValidApi && (encryptedApiKey || apiKey)) {
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={onTestApiKey}
            disabled={disabled || !apiKey || isTestingKey}
            type="button"
          >
            {isTestingKey ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Testing
              </>
            ) : (
              "Test"
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={onCancelApiKey}
            disabled={disabled || !encryptedApiKey}
            type="button"
          >
            Cancel
          </Button>
        </>
      );
    }

    if (isApiKeyChecked && !isValidApi && (encryptedApiKey || apiKey)) {
      return (
        <>
          <Button
            variant="destructive"
            size="sm"
            className="h-8 text-xs"
            onClick={onTestApiKey}
            disabled={disabled || !apiKey || isTestingKey}
            type="button"
          >
            {isTestingKey ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Retesting
              </>
            ) : (
              "Retest"
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={onCancelApiKey}
            disabled={disabled}
            type="button"
          >
            Cancel
          </Button>
        </>
      );
    }

    return null;
  };

  return (
    <Card className="shadow-sm flex-1 flex flex-col">
      <CardHeader className="px-5 pb-3">
        <CardTitle className="text-sm">Payment Preferences</CardTitle>
        <CardDescription className="text-xs">
          Input payment preference and API authentication information.
        </CardDescription>
      </CardHeader>

      <div className="px-5">
        <Alert className="border-yellow-300 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/30">
          <AlertDescription className="text-xs text-yellow-700 dark:text-yellow-400 leading-relaxed">
            <div className="font-medium mb-1 text-yellow-800 dark:text-yellow-300">
              Note:
            </div>

            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-current" />
              <span>
                The payment gateway must be selected carefully to ensure compatibility with your payment requirements.
                API secret key should be used correctly and entered exactly as provided by the gateway service.
                Key must be stored securely and protected using proper encryption practices.
                Incorrect gateway selection or insecure key handling may lead to payment failures or security risks.
              </span>
            </div>
          </AlertDescription>
        </Alert>
      </div>

      <CardContent className="flex-1 px-5">
        <div className="space-y-7">
          {/* Gateway Selection */}
          <div>
            <label className="mb-3 block text-sm font-medium">
              Payment Gateway
            </label>

            <div className="grid gap-2">
              {gateways.map((gateway) => {
                const active = selectedGateway === gateway.name;
                const isDisabled = disabled || !gateway.is_active;

                return (
                  <button
                    key={gateway.id}
                    onClick={() =>
                      !isDisabled && onGatewayChange(gateway.name)
                    }
                    disabled={isDisabled}
                    type="button"
                    className={cn(
                      "flex items-center justify-between rounded-lg border p-5 transition-all",
                      active
                        ? "border-primary bg-primary/5"
                        : "border-muted hover:border-primary/50",
                      isDisabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      {/* Radio (visual only) */}
                      <span
                        className={cn(
                          "h-4 w-4 rounded-full border flex items-center justify-center",
                          active ? "border-black" : "border-muted"
                        )}
                      >
                        {active && (
                          <span className="h-2 w-2 rounded-full bg-black" />
                        )}
                      </span>

                      <div
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-lg",
                          active ? "bg-[#635BFF]/10" : "bg-muted"
                        )}
                      >
                        {gateway.name === "Stripe" && (
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="#635BFF"
                          >
                            <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z" />
                          </svg>
                        )}
                      </div>

                      <div className="text-left">
                        <p className="font-medium">{gateway.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {gateway.is_active ? "Available" : "Not available"}
                        </p>
                      </div>
                    </div>

                    {active && (
                      <Badge className="border-green-500/20 bg-green-500/10 text-green-600">
                        Active
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Currency */}
          <div>
            <label className="mb-3 block text-sm font-medium">
              Currency <span className="text-destructive">*</span>
            </label>
            <Select
              value={selectedCurrency}
              onValueChange={(v) => onCurrencyChange(v as Currency)}
              disabled={disabled}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {availableCurrencies.map((currency) => (
                  <SelectItem key={currency} value={currency}>
                    {currency} – {CURRENCY_NAMES[currency]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Duration */}
          <div>
            <label className="mb-3 block text-sm font-medium">
              Payment Link Expiration <span className="text-destructive">*</span>
            </label>
            <Select
              value={selectedDuration}
              onValueChange={onDurationChange}
              disabled={disabled}
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select expiration" />
              </SelectTrigger>
              <SelectContent>
                {availableDurations.map((duration) => (
                  <SelectItem key={duration} value={duration}>
                    {duration}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* API Key */}
          <div>
            <label className="mb-3 block text-sm font-medium">
              API Key <span className="text-destructive">*</span>
            </label>

            <div className="relative">
              <Input
                type={showApiKey ? "text" : "password"}
                value={displayValue}
                onChange={(e) => {
                  if (isEditingKey) onApiKeyChange(e.target.value);
                }}
                disabled={isInputDisabled}
                readOnly={!isEditingKey}
                className="h-10 pr-24 font-mono"
              />

              <div className="absolute right-1 top-1 flex gap-3">
                {(displayValue || isEditingKey) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                  >
                    {showApiKey ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                )}
                {renderApiKeyButtons()}
              </div>
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Shield className="h-3 w-3" />
              {isEditingKey
                ? "Keep your API key secure and never share it publicly"
                : "Your API key is encrypted and stored securely"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentGateway;
