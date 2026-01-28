import { NotificationConfig, NotificationMode, PartialNotifications } from '../types/notifications';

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