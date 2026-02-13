import type { ConfigServerParams, PaymentOn, PaymentStep,PaymentsConfig } from '../types/payment-settings';
import JSEncrypt from 'jsencrypt';

// ============================================================================
// PAYMENT CONDITION UTILITIES
// ============================================================================

/**
 * Get the step order for payment conditions
 */
export function getStepOrder(step: keyof PaymentStep): number {
  const stepsOrder: Record<keyof PaymentStep, number> = {
    before_work_order_create: 1,
    before_start_travel: 2,
    before_end_travel: 3,
    before_start_work: 4,
    before_end_work: 5,
    before_work_order_close: 6,
  };
  return stepsOrder[step] || 0;
}

/**
 * Get the advance payment step order from config
 */
export function getAdvancePaymentStepOrder(paymentsConfig: PaymentsConfig): number {
  const advanced = paymentsConfig.advanced;
  if (advanced.before_work_order_create) return 1;
  if (advanced.before_start_travel) return 2;
  if (advanced.before_end_travel) return 3;
  if (advanced.before_start_work) return 4;
  if (advanced.before_end_work) return 5;
  if (advanced.before_work_order_close) return 6;
  return 0;
}

/**
 * Check if remaining payment option should be disabled
 */
export function shouldDisableRemainingOption(
  stepKey: keyof PaymentStep,
  paymentsConfig: PaymentsConfig
): boolean {
  return getStepOrder(stepKey) < getAdvancePaymentStepOrder(paymentsConfig);
}

/**
 * Check if any payment condition is selected
 */
export function isAnyPaymentConditionSelected(paymentsConfig: PaymentsConfig): boolean {
  const { full_payment, advanced, remaining } = paymentsConfig;

  const hasFullPayment = Object.values(full_payment).some((v) => v === true);
  const hasAdvanced = Object.values(advanced).some((v) => v === true);
  const hasRemaining = Object.values(remaining).some((v) => v === true);

  return hasFullPayment || (hasAdvanced && hasRemaining);
}

/**
 * Check if payment collection is on work order close for ticket level
 */
export function checkPaymentCollectionOn(paymentsConfig: PaymentsConfig): boolean {
  return paymentsConfig.payment_on === "Ticket" &&
    paymentsConfig.full_payment.before_work_order_create
    ? false
    : paymentsConfig.full_payment.before_work_order_close;
}

/**
 * Parse duration string to hours
 */
export function parseDurationToHours(duration: string): number {
  const match = duration.match(/^([\d.]+)\s*(Hour|Hours)$/i);
  if (match) {
    return parseFloat(match[1]);
  }
  return 24; // default
}

/**
 * Format hours to duration string
 */
export function formatDurationString(hours: number): string {
  const scale = hours > 1 ? "Hours" : "Hour";
  return `${hours} ${scale}`;
}

/**
 * Reset all payment step keys to false
 */
export function resetPaymentStep(): PaymentStep {
  return {
    before_work_order_create: false,
    before_start_travel: false,
    before_end_travel: false,
    before_start_work: false,
    before_end_work: false,
    before_work_order_close: false,
  };
}

// ============================================================================
// API KEY ENCRYPTION
// ============================================================================


const ENCRYPTION_PUBLIC_KEY = `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu5tk2Cn5aoh3jp0Ssbp5b+lBsfWTeOyZgkeh+F1o5JygfXv5KEfcmBLHoHxAM3MbHlOstlZXUYwIgAhyrYhXZIsmXD0eMXkb66Pc/eveuI1Giv1VecXAM8mrI6U9IwZMukhFhiCNzmDEpV3+0Rk4AFfAb/iDaKLDVVqpiOzuaRH8z4AeaMiPIaj5pW4Dc4Rc9UPe7sS3RRtT5dHVH0LsLN6DiCLnTX1gvfrVMclvxJjAH9N5kkWeL7cul+pDXbUKdVaDFw99zXOFIeUySL8b5Jx4tzlQyS8F6mjySbFgR+QMnhvNBrvob2CgODO1BxZQtjLbcURFSJUm79C8uo0obwIDAQAB`;

/**
 * Encrypt API key using RSA public key
 */
export function encryptApiKey(plainText: string): string {
  const encrypt = new JSEncrypt();
  encrypt.setPublicKey(ENCRYPTION_PUBLIC_KEY);
  const encrypted = encrypt.encrypt(plainText);
  if (!encrypted) {
    throw new Error('Encryption failed');
  }
  return encrypted;
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * Extract error message from API response
 */
export function extractErrorMessage(response: any): string {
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
}

// ============================================================================
// CONFIG UTILITIES
// ============================================================================

/**
 * Build payment config payload
 */
export function buildPaymentPayload(
  configData: ConfigServerParams,
  paymentOn: string,
  selectedGateway: string,
  selectedDuration: string,
  fullPayment: PaymentStep,
  advanced: PaymentStep,
  remaining: PaymentStep,
  storedEncryptedKey: string,
  selectedCurrency: string
): ConfigServerParams {
  return {
    ...configData,
    payments_config: {
      ...configData.payments_config,
      payment_on: paymentOn as any,
      payment_gateway: selectedGateway as any,
      payment_link_expiry_time: parseDurationToHours(selectedDuration),
      full_payment: fullPayment,
      advanced,
      remaining,
      payment_credentials: {
        api_key: storedEncryptedKey,
        currency_supported: selectedCurrency as any,
        gateway_name: selectedGateway as any,
      },
    },
  };
}

/**
 * Build default payment config payload
 */
export function buildDefaultPaymentPayload(
  defaultConfigData: ConfigServerParams,
  storedEncryptedKey: string
): ConfigServerParams {
  return {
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
}

/**
 * Update payment condition based on option selected
 */
export function updatePaymentCondition(
  option: string,
  setFullPayment: (step: PaymentStep) => void,
  setAdvanced: (step: PaymentStep) => void,
  setRemaining: (step: PaymentStep) => void
): void {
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
}

// ============================================================================
// CONSTANTS
// ============================================================================

export const AVAILABLE_DURATIONS = [
  "0.5 Hour", "1 Hour", "2 Hours", "3 Hours", "4 Hours", "5 Hours", "6 Hours",
  "7 Hours", "8 Hours", "9 Hours", "10 Hours", "11 Hours", "12 Hours", "13 Hours",
  "14 Hours", "15 Hours", "16 Hours", "17 Hours", "18 Hours", "19 Hours", "20 Hours",
  "21 Hours", "22 Hours", "23 Hours", "24 Hours",
];

// Add these to your existing payment-utils.ts file

// ============================================================================
// STATE UPDATE UTILITIES
// ============================================================================

/**
 * Extract state from config object
 */
export function extractConfigState(config: ConfigServerParams) {
  const paymentConfig = config.payments_config;
  return {
    paymentOn: paymentConfig.payment_on,
    fullPayment: paymentConfig.full_payment,
    advanced: paymentConfig.advanced,
    remaining: paymentConfig.remaining,
    gateway: paymentConfig.payment_gateway,
    currency: paymentConfig.payment_credentials.currency_supported,
    duration: formatDurationString(paymentConfig.payment_link_expiry_time),
    hasApiKey: !!paymentConfig.payment_credentials.api_key,
    encryptedKey: paymentConfig.payment_credentials.api_key || "",
  };
}

/**
 * Handle payment on change
 */
export function handlePaymentOnUpdate(
  method: PaymentOn,
  originalConfig: ConfigServerParams | null
) {
  if (!originalConfig) return null;
  const configCopy = structuredClone(originalConfig);
  configCopy.payments_config.payment_on = method;
  return {
    paymentOn: method,
    fullPayment: configCopy.payments_config.full_payment,
    advanced: configCopy.payments_config.advanced,
    remaining: configCopy.payments_config.remaining,
  };
}

/**
 * Check if payment condition is selected
 */
export function checkPaymentConditionSelected(
  fullPayment: PaymentStep,
  advanced: PaymentStep,
  remaining: PaymentStep
): boolean {
  const checkStep = (step: PaymentStep) => Object.values(step).some(Boolean);
  return checkStep(fullPayment) || checkStep(advanced) || checkStep(remaining);
}

/**
 * Check if configuration has changes
 */
export function hasConfigChanges(
  currentPayload: ConfigServerParams | null,
  originalConfig: ConfigServerParams | null
): boolean {
  if (!originalConfig || !currentPayload) return false;
  return JSON.stringify(currentPayload) !== JSON.stringify(originalConfig);
}

/**
 * Validate save conditions
 */
export function canSaveConfig(
  isApiKeyChecked: boolean,
  isValidApi: boolean,
  hasConditionSelected: boolean,
  hasGateway: boolean
): boolean {
  return isApiKeyChecked && isValidApi && hasConditionSelected && hasGateway;
}

/**
 * Save to local storage
 */
export function saveToLocalStorage(paymentOn: string, currency: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("payment_on", paymentOn);
    localStorage.setItem("currency", currency);
  }
}

/**
 * Handle API key validation
 */
export async function validateApiKey(
  token: string,
  userInputKey: string,
  selectedGateway: string,
  selectedCurrency: string,
  validateGatewayKey: any
): Promise<{ isValid: boolean; encrypted: string; message: string }> {
  const encrypted = encryptApiKey(userInputKey);
  
  const response = await validateGatewayKey(token, {
    encrypted_api_key: encrypted,
    gateway: selectedGateway,
    currency: selectedCurrency,
  });

  const isValid = !!(response.status && response.data);
  const message = isValid 
    ? response.data![0].msg 
    : response.error?.msg || "Invalid API key";

  return { isValid, encrypted, message };
}