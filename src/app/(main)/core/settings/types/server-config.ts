export interface AutoAssignmentParameters {
    is_auto_dispatch_enabled: boolean;
    radius1: number;
    radius2: number;
    radius3: number;
    radius4: number;
    radius5: number;
    based_on_base_location: boolean;
    based_on_both_location: boolean;
}
export interface AutoScheduleParameters {
    include_all_if_not_found: boolean,
    include_rating: number,
    schedule_work_order_for_time: number,
    schedule_work_order_after_time: number,
    send_work_order_to_how_many_fr: number | null
}
export interface IframeFieldAgentLocation {
    fr_base_location: boolean
}
export interface BlockEmailNotifications {
    email_notification_cust: boolean;
    email_notification_disp: boolean;
}
export interface CommAutoResponses {
    communication_autoresponses: boolean
}
export interface DedicatedFieldAgent {
    is_dedicated_field_agent: boolean
}
export interface SyncDataCrm {
    default_time_interval: number
}
export interface DefaultVisitDuration {
    visit_time_interval: number
}
export interface CrmItem {
    crm: string
    value: boolean
}

export interface serverConfig {
    Block_email_notif: BlockEmailNotifications;
    Com_auto_responses: CommAutoResponses;
    Dedicated_field_agent: DedicatedFieldAgent;
    auto_assignement: AutoAssignmentParameters;
    auto_schedule_from_iframe_button: AutoScheduleParameters;
    crm_list: CrmItem[];
    iframe_schedule_visit_screen: IframeFieldAgentLocation;
    sync_freshservice_frehsdesk: SyncDataCrm;
}

export interface generalConfig {
    Default_Visit_Duration: DefaultVisitDuration;
}