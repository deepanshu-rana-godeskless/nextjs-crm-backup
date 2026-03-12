/**
 * Types for the Distribution Map module
 */

export interface DistributionLocation {
    id: number;
    name: string;
    type: 'warehouse' | 'distribution-center' | 'customer' | 'pickup-point';
    coordinates: {
        latitude: number;
        longitude: number;
    };
    address: string;
    contactInfo?: {
        phone?: string;
        email?: string;
        contactPerson?: string;
    };
    operatingHours?: string;
    capacity?: number;
    currentLoad?: number;
}

export interface DistributionRoute {
    id: number;
    routeName: string;
    driverId: number;
    vehicleId: number;
    startLocation: DistributionLocation;
    stops: RouteStop[];
    estimatedDistance: number;
    estimatedDuration: number;
    status: 'planned' | 'in-progress' | 'completed' | 'cancelled';
    startTime: string;
    endTime?: string;
}

export interface RouteStop {
    id: number;
    sequence: number;
    location: DistributionLocation;
    estimatedArrival: string;
    actualArrival?: string;
    deliveryItems: RouteDeliveryItem[];
    status: 'pending' | 'arrived' | 'delivered' | 'failed';
    notes?: string;
}

export interface RouteDeliveryItem {
    orderId: number;
    customerName: string;
    itemCount: number;
    deliveryType: 'standard' | 'express' | 'same-day';
    requiresSignature: boolean;
}

export interface MapFilters {
    locationType?: DistributionLocation['type'];
    routeStatus?: DistributionRoute['status'];
    dateRange?: {
        from: string;
        to: string;
    };
}