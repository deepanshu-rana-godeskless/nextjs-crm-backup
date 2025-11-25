// Types for ticket details page
// Follows project type conventions

export interface TicketDetailsResponse {
    status: boolean;
    data: TicketDetails[];
    error: Record<string, unknown>;
}

export interface TicketDetails {
    id: number;
    name: string;
    description: string;
    ticket_status: string;
    ticket_priority: string;
    reported_date: string;
    source: string;
    ticket_type: string;
    address?: any;
    location_address?: any;
    assign_agent?: any;
    assign_dispatcher?: any;
    group_id?: any;
    tags?: string;
    requester_email?: string;
    requester_id?: number;
    requester_name?: string;
    visit_details?: any[];
    asset?: any;
    location?: any;
    fw_ticket_id?: string | number;
    assign_assets?: any[];
    attachments?: any[];
    ticket_source?: string;
    preferred_time?: any;
    componant_name?: string;
    is_child_ticket_open?: boolean;
    skill?: string;
    incident_type?: string;
    location_information_flag?: number;
    requestor_info?: any;
    solutions?: any;
    visit_count?: number;
    reported_by_language?: string;
    note?: any;
    feedback?: any;
    fr_rating?: any[];
    total_visit_count?: number;
    close_visit_count?: number;
    timezone?: string;
    sc_name?: string;
    inv_asset_id?: string;
    part_required?: any[];
    inv_asset_type?: string;
    is_active?: boolean;
    company?: string;
    preferred_communication_channel?: boolean;
    preferred_channel_selected?: any;
    payment_details?: any;
    associated_assets?: any[];
    inv_asset_name?: string;
    disable_schedule?: boolean;
    is_payment_required?: boolean;
}