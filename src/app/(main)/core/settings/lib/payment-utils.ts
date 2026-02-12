import { PaymentStep, PaymentsConfig } from '../types/payment-settings';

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