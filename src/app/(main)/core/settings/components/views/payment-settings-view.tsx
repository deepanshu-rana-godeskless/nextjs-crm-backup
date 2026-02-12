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
    parseDurationToHours,
    formatDurationString,
    resetPaymentStep,
} from "../../lib/payment-utils";

// Encryption utility
import JSEncrypt from 'jsencrypt';

const ENCRYPTION_PUBLIC_KEY = `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu5tk2Cn5aoh3jp0Ssbp5b+lBsfWTeOyZgkeh+F1o5JygfXv5KEfcmBLHoHxAM3MbHlOstlZXUYwIgAhyrYhXZIsmXD0eMXkb66Pc/eveuI1Giv1VecXAM8mrI6U9IwZMukhFhiCNzmDEpV3+0Rk4AFfAb/iDaKLDVVqpiOzuaRH8z4AeaMiPIaj5pW4Dc4Rc9UPe7sS3RRtT5dHVH0LsLN6DiCLnTX1gvfrVMclvxJjAH9N5kkWeL7cul+pDXbUKdVaDFw99zXOFIeUySL8b5Jx4tzlQyS8F6mjySbFgR+QMnhvNBrvob2CgODO1BxZQtjLbcURFSJUm79C8uo0obwIDAQAB`;

const AVAILABLE_DURATIONS = [
    "0.5 Hour", "1 Hour", "2 Hours", "3 Hours", "4 Hours", "5 Hours", "6 Hours",
    "7 Hours", "8 Hours", "9 Hours", "10 Hours", "11 Hours", "12 Hours", "13 Hours",
    "14 Hours", "15 Hours", "16 Hours", "17 Hours", "18 Hours", "19 Hours", "20 Hours",
    "21 Hours", "22 Hours", "23 Hours", "24 Hours",
];

function encryptApiKey(plainText: string): string {
    const encrypt = new JSEncrypt();
    encrypt.setPublicKey(ENCRYPTION_PUBLIC_KEY);
    const encrypted = encrypt.encrypt(plainText);
    if (!encrypted) {
        throw new Error('Encryption failed');
    }
    return encrypted;
}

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

    // API Key State
    const [userInputKey, setUserInputKey] = React.useState("");
    const [storedEncryptedKey, setStoredEncryptedKey] = React.useState("");
    const [isApiKeyAvailable, setIsApiKeyAvailable] = React.useState(false);
    const [isApiKeyChecked, setIsApiKeyChecked] = React.useState(false);
    const [isValidApi, setIsValidApi] = React.useState(false);

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    // ============================================================================
    // UTILITY FUNCTIONS
    // ============================================================================

    const updateStateFromConfig = React.useCallback((config: ConfigServerParams) => {
        const paymentConfig = config.payments_config;
        setPaymentOn(paymentConfig.payment_on);
        setFullPayment(paymentConfig.full_payment);
        setAdvanced(paymentConfig.advanced);
        setRemaining(paymentConfig.remaining);
        setSelectedGateway(paymentConfig.payment_gateway);
        setSelectedCurrency(paymentConfig.payment_credentials.currency_supported);
        setSelectedDuration(formatDurationString(paymentConfig.payment_link_expiry_time));
    }, []);

    const resetToOriginalConfig = React.useCallback(() => {
        if (originalConfigData) {
            updateStateFromConfig(originalConfigData);
        }
    }, [originalConfigData, updateStateFromConfig]);

    const extractErrorMessage = (response: any): string => {
        try {
            if (response?.error?.msg) return response.error.msg;
            if (response?.error?.message) {
                const parsed = JSON.parse(response.error.message);
                return parsed?.error?.msg || response.error.message;
            }
        } catch {
            return response?.error?.message || "An error occurred";
        }
        return "An error occurred";
    };

    // ============================================================================
    // API FUNCTIONS
    // ============================================================================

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
            const serverConfig = data.config_server_param;
            const defaultConfig = data.default_server_config_param;

            setConfigData(serverConfig);
            setOriginalConfigData(structuredClone(serverConfig));
            setDefaultConfigData(structuredClone(defaultConfig));

            setSupportedGateways(data.payment_gateways);
            setAvailableCurrencies(data.payment_currency.map((c) => c.code));

            updateStateFromConfig(serverConfig);

            const hasApiKey = !!serverConfig.payments_config.payment_credentials.api_key;
            setIsApiKeyAvailable(hasApiKey);
            setIsApiKeyChecked(hasApiKey);
            setIsValidApi(hasApiKey);
            setStoredEncryptedKey(serverConfig.payments_config.payment_credentials.api_key || "");
            setUserInputKey("");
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

    // ============================================================================
    // EVENT HANDLERS
    // ============================================================================

    const handlePaymentOnChange = (method: PaymentOn) => {
        if (!originalConfigData) return;

        const configCopy = structuredClone(originalConfigData);
        configCopy.payments_config.payment_on = method;

        setPaymentOn(method);
        setFullPayment(configCopy.payments_config.full_payment);
        setAdvanced(configCopy.payments_config.advanced);
        setRemaining(configCopy.payments_config.remaining);
    };

    const handlePaymentConditionChange = (option: string) => {
        const resetStep = resetPaymentStep();

        const conditionMap: Record<string, () => void> = {
            "before_work_order_create_full_payment": () =>
                setFullPayment({ ...resetStep, before_work_order_create: true }),
            "before_work_order_close_full_payment": () =>
                setFullPayment({ ...resetStep, before_work_order_close: true }),
            "before_work_order_create_advanced": () => {
                setAdvanced({ ...resetStep, before_work_order_create: true });
                setRemaining({ ...resetStep, before_work_order_close: true });
            },
            "before_start_work_advanced": () => {
                setAdvanced({ ...resetStep, before_start_work: true });
                setRemaining({ ...resetStep, before_work_order_close: true });
            },
            "before_work_order_close_remaining": () =>
                setRemaining({ ...resetStep, before_work_order_close: true }),
        };

        conditionMap[option]?.();
    };
    const handleTestApiKey = async () => {
        if (!token || !userInputKey.trim()) {
            toast.error(!token ? "No access token found" : "Please enter an API key");
            return;
        }

        try {
            setTestingKey(true);
            const encrypted = encryptApiKey(userInputKey);
            const toastId = toast.loading("Validating API key...");

            const response = await validateGatewayKey(token, {
                encrypted_api_key: encrypted,
                gateway: selectedGateway,
                currency: selectedCurrency,
            });

            toast.dismiss(toastId);

            const isValid = !!(response.status && response.data); // Add !! to convert to boolean

            setIsApiKeyChecked(true);
            setIsValidApi(isValid);
            setIsApiKeyAvailable(isValid);

            if (isValid) {
                setStoredEncryptedKey(encrypted);
                toast.success(response.data![0].msg); // Add non-null assertion
            } else {
                toast.error(response.error?.msg || "Invalid API key");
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

        return {
            ...configData,
            payments_config: {
                ...configData.payments_config,
                payment_on: paymentOn,
                payment_gateway: selectedGateway,
                payment_link_expiry_time: parseDurationToHours(selectedDuration),
                full_payment: fullPayment,
                advanced,
                remaining,
                payment_credentials: {
                    api_key: storedEncryptedKey,
                    currency_supported: selectedCurrency,
                    gateway_name: selectedGateway,
                },
            },
        };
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
                const errorMsg = extractErrorMessage(response);
                toast.error(errorMsg, { duration: 10000 });
                resetToOriginalConfig();
                return;
            }

            toast.success("Payment settings saved successfully");

            if (typeof window !== "undefined") {
                localStorage.setItem("payment_on", payload.payments_config.payment_on);
                localStorage.setItem("currency", payload.payments_config.payment_credentials.currency_supported);
            }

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
        if (!token) {
            toast.error("No access token found");
            return;
        }

        if (!defaultConfigData) {
            toast.error("Default configuration not available");
            return;
        }

        try {
            setSaving(true);
            const toastId = toast.loading("Saving default payment settings...");

            const defaultPayload: ConfigServerParams = {
                ...defaultConfigData,
                payments_config: {
                    ...defaultConfigData.payments_config,
                    payments_enabled: true,
                    payment_gateway: "Stripe",
                    payment_credentials: {
                        api_key: storedEncryptedKey,
                        currency_supported: "USD",
                        gateway_name: "Stripe",
                    },
                },
                apply_default_config: true,
            };

            const response = await updatePaymentConfig(token, defaultPayload);

            toast.dismiss(toastId);

            if (!response?.status) {
                const errorMsg = extractErrorMessage(response);
                toast.error(errorMsg, { duration: 10000 });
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

    // ============================================================================
    // COMPUTED VALUES
    // ============================================================================

    const hasChanges = React.useMemo(() => {
        if (!originalConfigData) return false;
        const currentPayload = buildPayload();
        if (!currentPayload) return false;
        return JSON.stringify(currentPayload) !== JSON.stringify(originalConfigData);
    }, [originalConfigData, buildPayload]);

    const isAnyPaymentConditionSelected = React.useCallback(() => {
        const checkStep = (step: PaymentStep) => Object.values(step).some(Boolean);
        return checkStep(fullPayment) || checkStep(advanced) || checkStep(remaining);
    }, [fullPayment, advanced, remaining]);

    const canSave = React.useMemo(() => {
        return isApiKeyChecked && isValidApi && isAnyPaymentConditionSelected() && !!selectedGateway;
    }, [isApiKeyChecked, isValidApi, isAnyPaymentConditionSelected, selectedGateway]);

    // ============================================================================
    // RENDER
    // ============================================================================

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
                    <strong>Info Alert!</strong> Please work with an expert before you modify configuration!
                </AlertDescription>
            </Alert>

            <Alert className="flex items-start gap-2 border-yellow-300 bg-yellow-50 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-950/30">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0 text-current" />
                <AlertDescription className="text-xs leading-relaxed text-yellow-700 dark:text-yellow-400">
                    The updated settings are applicable on the new ticket/work order created after the changes are saved.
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
                    <PaymentCollectionMethod
                        selected={paymentOn}
                        onSelect={handlePaymentOnChange}
                        disabled={trialExpired}
                    />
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