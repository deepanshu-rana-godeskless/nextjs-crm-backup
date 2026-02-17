/**
 * Types for the Resource Type module
 */

export interface ResourceType {
    id: number;
    name: string;
    category: string;
    description?: string;
    unit: string;
    isActive: boolean;
    attributes: ResourceAttribute[];
    createdAt: string;
    updatedAt: string;
}

export interface ResourceAttribute {
    id: number;
    name: string;
    type: 'text' | 'number' | 'date' | 'boolean' | 'enum';
    isRequired: boolean;
    defaultValue?: string;
    enumValues?: string[];
}

export interface ResourceTypeFilters {
    search?: string;
    category?: string;
    status?: 'active' | 'inactive';
}