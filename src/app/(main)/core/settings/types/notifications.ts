// ============================================================================
// Notification Settings Types - API Responses and UI Models
// ============================================================================

// ============================================================================
// Partial Notifications - Individual notification toggles
// ============================================================================

export interface PartialNotifications {
    // Ticket
    create_ticket: boolean;
    
    // Schedule Visit
    schedule_visit: boolean;
    recurring_visit: boolean;
    
    // SnapHelp Web Schedule
    share_link: boolean;
    web_schedule: boolean;
    
    // Auto Schedule
    auto_schedule: boolean;
    
    // Additional Visit
    add_visit: boolean;
    
    // Visit Accept
    visit_accept: boolean;
    visit_reject: boolean;
    
    // Visit Updation
    reschedule_visit: boolean;
    reassign_visit: boolean;
    update_recurring: boolean;
    delete_recurring: boolean;
    
    // Session Generation
    call_request: boolean;
    
    // Travel Actions
    start_travel: boolean;
    end_travel: boolean;
    start_work: boolean;
    end_work: boolean;
    
    // Ticket Closure
    ticket_feedback: boolean;
    ticket_close: boolean;
    
    // Other fields (not displayed but part of API)
    update_loc: boolean;
    update_sub: boolean;
    update_desc: boolean;
}

// ============================================================================
// Notification Config - All/None/Custom settings
// ============================================================================

export interface NotificationConfig {
    all_notifications: boolean;
    partial_notifications: boolean;
    partial: PartialNotifications;
}

// ============================================================================
// Preferred Communication Channels
// ============================================================================

export interface CommunicationChannels {
    whatsapp: boolean;
    sms: boolean;
    email: boolean;
}

export interface PreferredCommunication {
    preferred_communication_channel: boolean;
    channels: CommunicationChannels;
}

// ============================================================================
// Payment Config (not used in this view but part of API response)
// ============================================================================

export interface PaymentConfig {
    payments_enabled: boolean;
    payment_on: string;
    payment_gateway: string;
    payment_link_expiry_time: number;
    advanced: Record<string, boolean>;
    remaining: Record<string, boolean>;
    full_payment: Record<string, boolean>;
    payment_credentials?: {
        gateway_name: string;
        api_key: string;
        currency_supported: string;
    };
}

// ============================================================================
// Config Server Param - Main configuration object
// ============================================================================

export interface ConfigServerParam {
    Notification_config: NotificationConfig;
    preferred_communication: PreferredCommunication;
    payments_config: PaymentConfig;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface PaymentGateway {
    id: number;
    name: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface PaymentCurrency {
    label: string;
    code: string;
}

export interface NotificationConfigData {
    default_server_config_param: ConfigServerParam;
    config_server_param: ConfigServerParam;
    payment_gateways: PaymentGateway[];
    payment_currency: PaymentCurrency[];
}

export interface GetNotificationConfigResponse {
    status: boolean;
    data: NotificationConfigData[];
    error: Record<string, unknown>;
}

export interface UpdateNotificationConfigResponse {
    status: boolean;
    data: any[];
    error: Record<string, unknown>;
}

// ============================================================================
// UI State Types
// ============================================================================

export type NotificationMode = 'all' | 'none' | 'custom';

export interface NotificationSettingsState {
    loading: boolean;
    saving: boolean;
    configData: ConfigServerParam | null;
    defaultConfigData: ConfigServerParam | null;
    hasChanges: boolean;
}

// ============================================================================
// Custom Notification Category for UI Display
// ============================================================================

export interface NotificationItem {
    key: keyof PartialNotifications;
    label: string;
    description: string;
}

export interface NotificationCategory {
    id: number;
    title: string;
    icon: string;
    items: NotificationItem[];
}

// ============================================================================
// Custom Notification Categories Configuration
// ============================================================================

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = [
    {
        id: 1,
        title: "Ticket",
        icon: "Ticket",
        items: [
            { key: "create_ticket", label: "Ticket Creation", description: "Notify when a new ticket is created" }
        ]
    },
    {
        id: 2,
        title: "Schedule Visit",
        icon: "CalendarClock",
        items: [
            { key: "schedule_visit", label: "Schedule Visit", description: "Notify when a visit is scheduled" },
            { key: "recurring_visit", label: "Recurring Visit", description: "Notify for recurring visit schedules" }
        ]
    },
    {
        id: 3,
        title: "SnapHelp Web Schedule",
        icon: "Link",
        items: [
            { key: "share_link", label: "Share Link", description: "Notify when a scheduling link is shared" },
            { key: "web_schedule", label: "Schedule Visit", description: "Notify for web-based schedule visits" }
        ]
    },
    {
        id: 4,
        title: "Auto Schedule",
        icon: "Zap",
        items: [
            { key: "auto_schedule", label: "Auto Schedule", description: "Notify for auto-scheduled visits" }
        ]
    },
    {
        id: 5,
        title: "Additional Visit",
        icon: "HousePlus",
        items: [
            { key: "add_visit", label: "Additional Visit", description: "Notify when an additional visit is added" }
        ]
    },
    {
        id: 6,
        title: "Visit Accept",
        icon: "CheckCircle2",
        items: [
            { key: "visit_accept", label: "Visit Accept", description: "Notify when a visit is accepted" }
        ]
    },
    {
        id: 7,
        title: "Visit Updation",
        icon: "Edit3",
        items: [
            { key: "reschedule_visit", label: "Reschedule Visit", description: "Notify when a visit is rescheduled" },
            { key: "reassign_visit", label: "Reassign Visit", description: "Notify when a visit is reassigned" },
            { key: "update_recurring", label: "Update Recurring", description: "Notify when recurring visit is updated" },
            { key: "delete_recurring", label: "Delete Recurring", description: "Notify when recurring visit is deleted" }
        ]
    },
    {
        id: 8,
        title: "Session Generation",
        icon: "Video",
        items: [
            { key: "call_request", label: "Video Call Request", description: "Notify for video call session requests" }
        ]
    },
    {
        id: 9,
        title: "Travel Actions",
        icon: "Navigation",
        items: [
            { key: "start_travel", label: "Start Travel", description: "Notify when technician starts traveling" },
            { key: "end_travel", label: "End Travel", description: "Notify when technician ends travel" },
            { key: "start_work", label: "Start Work", description: "Notify when technician starts work" },
            { key: "end_work", label: "End Work", description: "Notify when technician ends work" }
        ]
    },
    {
        id: 10,
        title: "Ticket Closure",
        icon: "TicketCheck",
        items: [
            { key: "ticket_feedback", label: "Feedback Link", description: "Send feedback link to customer" },
            { key: "ticket_close", label: "Close Ticket", description: "Notify when ticket is closed" }
        ]
    }
];

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Determine notification mode from config
 */
export function getNotificationMode(config: NotificationConfig): NotificationMode {
    if (config.all_notifications) {
        return 'all';
    }
    
    if (config.partial_notifications) {
        return 'custom';
    }
    
    // Check if any partial field is true
    const hasAnyPartialEnabled = Object.values(config.partial).some(v => v === true);
    if (hasAnyPartialEnabled) {
        return 'custom';
    }
    
    return 'none';
}

/**
 * Check if all partial notifications are false (for None mode detection)
 */
export function areAllPartialNotificationsOff(partial: PartialNotifications): boolean {
    return Object.values(partial).every(v => v === false);
}
