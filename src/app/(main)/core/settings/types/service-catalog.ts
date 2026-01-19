export interface AllServiceCatalogItem {
    id: number;
    name: string;
    total_cost: number;
    created_at: string;
    created_by: number;
    description: string | null;
    discount: number | null;
    is_deleted: boolean;
    last_updated_by: number;
    updated_at: string;
}

export interface AllServiceCatalogResponse {
    status: boolean;
    data: Array<{ results: AllServiceCatalogItem[] }>;
    error: Record<string, unknown>;
}