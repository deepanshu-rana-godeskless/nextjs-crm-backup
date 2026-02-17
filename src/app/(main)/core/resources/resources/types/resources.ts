/**
 * Types for the Resources module
 */

export interface Resource {
    id: number;
    name: string;
    type: string;
    typeId: number;
    description?: string;
    serialNumber?: string;
    barcode?: string;
    status: 'available' | 'in-use' | 'maintenance' | 'retired';
    location: string;
    assignedTo?: string;
    assignedDate?: string;
    attributes: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

export interface ResourceAssignment {
    id: number;
    resourceId: number;
    assignedTo: string;
    assignedBy: string;
    assignedDate: string;
    returnDate?: string;
    notes?: string;
    status: 'active' | 'returned' | 'overdue';
}

export interface ResourceFilters {
    search?: string;
    type?: string;
    status?: Resource['status'];
    location?: string;
    assignedTo?: string;
}