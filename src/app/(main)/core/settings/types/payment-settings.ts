// ============================================================================
// PAYMENT SETTINGS TYPES
// ============================================================================

export type PaymentOn = "Ticket" | "Work Order";
export type PaymentGateway = "Stripe" | "PayPal";
export type Currency = "USD" | "EUR" | "GBP" | "INR";

// Payment Step Configuration
export interface PaymentStep {
  before_work_order_create: boolean;
  before_start_travel: boolean;
  before_end_travel: boolean;
  before_start_work: boolean;
  before_end_work: boolean;
  before_work_order_close: boolean;
}

// Payment Credentials
export interface PaymentCredentials {
  api_key?: string;
  currency_supported: Currency;
  gateway_name: PaymentGateway;
}

// Payments Configuration
export interface PaymentsConfig {
  payments_enabled: boolean;
  payment_gateway: PaymentGateway;
  payment_on: PaymentOn;
  payment_link_expiry_time: number;
  full_payment: PaymentStep;
  advanced: PaymentStep;
  remaining: PaymentStep;
  payment_credentials: PaymentCredentials;
}

// Config Server Parameter
export interface ConfigServerParams {
  payments_config: PaymentsConfig;
  apply_default_config?: boolean;
}

// Supported Gateway
export interface SupportedGateway {
  id: string;
  name: PaymentGateway;
  is_active: boolean;
}

// Payment Currency
export interface PaymentCurrency {
  code: Currency;
  name: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface GetPaymentConfigResponse {
  status: boolean;
  data?: {
    config_server_param: ConfigServerParams;
    default_server_config_param: ConfigServerParams;
    payment_gateways: SupportedGateway[];
    payment_currency: PaymentCurrency[];
  }[];
  error?: {
    msg: string;
  };
}

export interface UpdatePaymentConfigResponse {
  status: boolean;
  data?: {
    config_server_param: ConfigServerParams;
  }[];
  error?: {
    msg: string;
  };
}