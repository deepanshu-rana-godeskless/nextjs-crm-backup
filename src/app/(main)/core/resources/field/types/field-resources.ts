/**
 * Types for the Field Resources module
 */

export interface FieldResource {
    id: number;
    resourceId: number;
    resourceName: string;
    fieldAgent: string;
    fieldLocation: string;
    deploymentDate: string;
    expectedReturnDate?: string;
    actualReturnDate?: string;
    currentStatus: 'deployed' | 'in-transit' | 'maintenance' | 'returned';
    coordinates?: {
        latitude: number;
        longitude: number;
    };
    notes?: string;
    checkInHistory: FieldCheckIn[];
}

export interface FieldCheckIn {
    id: number;
    timestamp: string;
    location: string;
    status: string;
    notes?: string;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
}

export interface FieldDeployment {
    id: number;
    resourceIds: number[];
    fieldAgent: string;
    destination: string;
    purpose: string;
    deploymentDate: string;
    expectedDuration: number;
    status: 'planning' | 'deployed' | 'completed';
}

export interface FieldResourceFilters {
    search?: string;
    fieldAgent?: string;
    status?: FieldResource['currentStatus'];
    location?: string;
}