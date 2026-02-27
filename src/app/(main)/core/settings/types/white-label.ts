export interface WhiteLabelResponse {
    status: boolean;
    data: Record<string, any>;
    error?: {
        msg?: string;
    };
}

export interface BaseFile {
    name: string;
    link: string;
    type: string;
}

export interface PdfFile extends BaseFile {
    checklist_scr_border_color?: string;
    checklist_scr_border_width?: number;
}

export interface WhiteLabelConfig {
    company_name: string;
    admin_files: BaseFile[];
    admin_white_label: boolean;
    trackhelp_files: BaseFile[];
    white_labled_app: boolean;
    snaphelp_files: BaseFile[];
    pdf_files: PdfFile[];
    snaphelpweb_white_labelling: boolean;
}

export interface FileDetails {
    url: string | null;
    file: File | null;
}

export interface AdminWhiteLabeling {
    login_logo_image: FileDetails;
    login_main_image: FileDetails;
    admin_header_image: FileDetails;
}

export interface DeviceWhiteLabeling {
    phone_bg: FileDetails;
    phone_splash: FileDetails;
    tab_bg: FileDetails;
    tab_splash: FileDetails;
}

export interface PdfWhiteLabeling {
    cover_page: FileDetails;
    checklist_scr_border_color: string;
    checklist_scr_border_width: number;
}