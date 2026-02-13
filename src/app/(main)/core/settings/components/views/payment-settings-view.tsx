"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Loader2, Save, RotateCcw, AlertCircle } from "lucide-react";
import { PaymentSettingsHeader } from "../helpers/payment-settings/payment-header";
import PaymentStructure from "../helpers/payment-settings/payment-structure";
import PaymentGateway from "../helpers/payment-settings/payment-gateway";
import PaymentCollectionMethod from "../helpers/payment-settings/payment-collection";

import { getPaymentConfig, updatePaymentConfig, validateGatewayKey } from "../../services";
import type {
  ConfigServerParams,
  PaymentOn,
  PaymentGateway as PaymentGatewayType,
  Currency,
  PaymentStep,
  SupportedGateway,
} from "../../types/payment-settings";
import {
  resetPaymentStep,
  updatePaymentCondition,
  handlePaymentOnUpdate,
  buildPaymentPayload,
  buildDefaultPaymentPayload,
  checkPaymentConditionSelected,
  hasConfigChanges,
  canSaveConfig,
  extractConfigState,
  extractErrorMessage,
  saveToLocalStorage,
  validateApiKey,
  AVAILABLE_DURATIONS,
} from "../../lib/payment-utils";

export default function PaymentSettingsView() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [testingKey, setTestingKey] = React.useState(false);

  const [configData, setConfigData] = React.useState<ConfigServerParams | null>(null);
  const [originalConfigData, setOriginalConfigData] = React.useState<ConfigServerParams | null>(null);
  const [defaultConfigData, setDefaultConfigData] = React.useState<ConfigServerParams | null>(null);
  const [supportedGateways, setSupportedGateways] = React.useState<SupportedGateway[]>([]);
  const [availableCurrencies, setAvailableCurrencies] = React.useState<Currency[]>([]);

  const [paymentOn, setPaymentOn] = React.useState<PaymentOn>("Ticket");
  const [fullPayment, setFullPayment] = React.useState<PaymentStep>(resetPaymentStep());
  const [advanced, setAdvanced] = React.useState<PaymentStep>(resetPaymentStep());
  const [remaining, setRemaining] = React.useState<PaymentStep>(resetPaymentStep());
  const [selectedGateway, setSelectedGateway] = React.useState<PaymentGatewayType>("Stripe");
  const [selectedCurrency, setSelectedCurrency] = React.useState<Currency>("USD");
  const [selectedDuration, setSelectedDuration] = React.useState("24 Hours");

  const [userInputKey, setUserInputKey] = React.useState("");
  const [storedEncryptedKey, setStoredEncryptedKey] = React.useState("");
  const [isApiKeyAvailable, setIsApiKeyAvailable] = React.useState(false);
  const [isApiKeyChecked, setIsApiKeyChecked] = React.useState(false);
  const [isValidApi, setIsValidApi] = React.useState(false);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const updateStateFromConfig = React.useCallback((state: ReturnType<typeof extractConfigState>) => {
    setPaymentOn(state.paymentOn);
    setFullPayment(state.fullPayment);
    setAdvanced(state.advanced);
    setRemaining(state.remaining);
    setSelectedGateway(state.gateway);
    setSelectedCurrency(state.currency);
    setSelectedDuration(state.duration);
    setIsApiKeyAvailable(state.hasApiKey);
    setIsApiKeyChecked(state.hasApiKey);
    setIsValidApi(state.hasApiKey);
    setStoredEncryptedKey(state.encryptedKey);
    setUserInputKey("");
  }, []);

  const resetToOriginalConfig = React.useCallback(() => {
    if (originalConfigData) {
      updateStateFromConfig(extractConfigState(originalConfigData));
    }
  }, [originalConfigData, updateStateFromConfig]);

  const fetchConfig = React.useCallback(async () => {
    if (!token) {
      toast.error("No access token found");
      return;
    }

    try {
      setLoading(true);
      const response = await getPaymentConfig(token);

      if (!response.status || !response.data?.[0]) {
        toast.error("Failed to fetch payment configuration");
        return;
      }

      const data = response.data[0];
      setConfigData(data.config_server_param);
      setOriginalConfigData(structuredClone(data.config_server_param));
      setDefaultConfigData(structuredClone(data.default_server_config_param));
      setSupportedGateways(data.payment_gateways);
      setAvailableCurrencies(data.payment_currency.map((c) => c.code));
      updateStateFromConfig(extractConfigState(data.config_server_param));
    } catch (error) {
      console.error("Error fetching payment config:", error);
      toast.error("Failed to fetch payment configuration");
    } finally {
      setLoading(false);
    }
  }, [token, updateStateFromConfig]);

  React.useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handlePaymentOnChange = (method: PaymentOn) => {
    const updated = handlePaymentOnUpdate(method, originalConfigData);
    if (updated) {
      setPaymentOn(updated.paymentOn);
      setFullPayment(updated.fullPayment);
      setAdvanced(updated.advanced);
      setRemaining(updated.remaining);
    }
  };

  const handlePaymentConditionChange = (option: string) => {
    updatePaymentCondition(option, setFullPayment, setAdvanced, setRemaining);
  };

  const handleTestApiKey = async () => {
    if (!token || !userInputKey.trim()) {
      toast.error(!token ? "No access token found" : "Please enter an API key");
      return;
    }

    try {
      setTestingKey(true);
      const toastId = toast.loading("Validating API key...");

      const result = await validateApiKey(
        token,
        userInputKey,
        selectedGateway,
        selectedCurrency,
        validateGatewayKey
      );

      toast.dismiss(toastId);

      setIsApiKeyChecked(true);
      setIsValidApi(result.isValid);
      setIsApiKeyAvailable(result.isValid);

      if (result.isValid) {
        setStoredEncryptedKey(result.encrypted);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
      setUserInputKey("");
    } catch (error: any) {
      console.error("Error testing API key:", error);
      toast.error(error.message || "Failed to validate API key");
      setIsApiKeyChecked(true);
      setIsValidApi(false);
      setIsApiKeyAvailable(false);
      setUserInputKey("");
    } finally {
      setTestingKey(false);
    }
  };

  const handleEditApiKey = () => {
    setIsApiKeyChecked(false);
    setIsValidApi(false);
    setIsApiKeyAvailable(false);
    setUserInputKey("");
  };

  const handleCancelApiKey = () => {
    const hadValidKey = !!storedEncryptedKey;
    setUserInputKey("");
    setIsApiKeyChecked(hadValidKey);
    setIsValidApi(hadValidKey);
    setIsApiKeyAvailable(hadValidKey);
  };

  const buildPayload = React.useCallback((): ConfigServerParams | null => {
    if (!configData) return null;
    return buildPaymentPayload(
      configData,
      paymentOn,
      selectedGateway,
      selectedDuration,
      fullPayment,
      advanced,
      remaining,
      storedEncryptedKey,
      selectedCurrency
    );
  }, [configData, paymentOn, selectedGateway, selectedDuration, fullPayment, advanced, remaining, storedEncryptedKey, selectedCurrency]);

  const handleSave = async () => {
    if (!token) {
      toast.error("No access token found");
      return;
    }

    const payload = buildPayload();
    if (!payload) {
      toast.error("Unable to build configuration payload");
      return;
    }

    try {
      setSaving(true);
      const toastId = toast.loading("Saving payment settings...");
      const response = await updatePaymentConfig(token, payload);
      toast.dismiss(toastId);

      if (!response?.status) {
        toast.error(extractErrorMessage(response), { duration: 10000 });
        resetToOriginalConfig();
        return;
      }

      toast.success("Payment settings saved successfully");
      saveToLocalStorage(payload.payments_config.payment_on, payload.payments_config.payment_credentials.currency_supported);
      setOriginalConfigData(structuredClone(payload));
      setConfigData(payload);
    } catch (error) {
      console.error("Error saving payment config:", error);
      toast.error("Something went wrong while saving payment settings");
      resetToOriginalConfig();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsDefault = async () => {
    if (!token || !defaultConfigData) {
      toast.error(!token ? "No access token found" : "Default configuration not available");
      return;
    }

    try {
      setSaving(true);
      const toastId = toast.loading("Saving default payment settings...");
      const defaultPayload = buildDefaultPaymentPayload(defaultConfigData, storedEncryptedKey);
      const response = await updatePaymentConfig(token, defaultPayload);
      toast.dismiss(toastId);

      if (!response?.status) {
        toast.error(extractErrorMessage(response), { duration: 10000 });
        resetToOriginalConfig();
        return;
      }

      toast.success("Default configuration saved successfully");
      await fetchConfig();
    } catch (error) {
      console.error("Error saving default payment config:", error);
      toast.error("Something went wrong while saving default settings");
      resetToOriginalConfig();
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = React.useMemo(() => hasConfigChanges(buildPayload(), originalConfigData), [buildPayload, originalConfigData]);
  const isAnyConditionSelected = React.useMemo(() => checkPaymentConditionSelected(fullPayment, advanced, remaining), [fullPayment, advanced, remaining]);
  const canSave = React.useMemo(() => canSaveConfig(isApiKeyChecked, isValidApi, isAnyConditionSelected, !!selectedGateway), [isApiKeyChecked, isValidApi, isAnyConditionSelected, selectedGateway]);

  if (loading) {
    return (
      <div className="space-y-6 p-1">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-6 rounded" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
        </div>
        <Skeleton className="h-12 w-full" />
        <div className="space-y-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-[600px]" />
        </div>
      </div>
    );
  }

  const trialExpired = false;

  return (
    <div className="space-y-6 p-1">
      <PaymentSettingsHeader />

      <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
        <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
          <strong>Info Alert!</strong> The updated settings are applicable on the new ticket/work order created after the changes are saved.
        </AlertDescription>
      </Alert>

      {trialExpired && (
        <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-950/30 dark:border-orange-800">
          <AlertTriangle className="h-4 w-4 text-orange-600 dark:text-orange-400 animate-pulse" />
          <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm">
            <strong>Trial Expired!</strong> Please upgrade to continue using this feature.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col lg:flex-row lg:items-stretch gap-8">
        <div className="lg:w-[58.33%] space-y-4">
          <PaymentCollectionMethod selected={paymentOn} onSelect={handlePaymentOnChange} disabled={trialExpired} />
          <PaymentStructure
            paymentOn={paymentOn}
            fullPayment={fullPayment}
            advanced={advanced}
            remaining={remaining}
            onConditionChange={handlePaymentConditionChange}
            disabled={trialExpired}
          />
        </div>

        <div className="lg:w-[41.67%] flex flex-col">
          <PaymentGateway
            selectedGateway={selectedGateway}
            gateways={supportedGateways}
            selectedCurrency={selectedCurrency}
            availableCurrencies={availableCurrencies}
            selectedDuration={selectedDuration}
            availableDurations={AVAILABLE_DURATIONS}
            apiKey={userInputKey}
            encryptedApiKey={storedEncryptedKey}
            isApiKeyAvailable={isApiKeyAvailable}
            isApiKeyChecked={isApiKeyChecked}
            isValidApi={isValidApi}
            onGatewayChange={setSelectedGateway}
            onCurrencyChange={setSelectedCurrency}
            onDurationChange={setSelectedDuration}
            onApiKeyChange={setUserInputKey}
            onTestApiKey={handleTestApiKey}
            onEditApiKey={handleEditApiKey}
            onCancelApiKey={handleCancelApiKey}
            disabled={trialExpired}
            isTestingKey={testingKey}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button variant="outline" onClick={handleSaveAsDefault} disabled={saving || !canSave || loading} className="gap-2">
          <RotateCcw className="h-4 w-4" />
          Reset to default settings
        </Button>
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={saving || !hasChanges || !canSave} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}