/**
 * Types for the Distribution Inventory module
 */

export interface DistributionOrder {
    id: number;
    orderNumber: string;
    customerName: string;
    destinationAddress: string;
    orderDate: string;
    requestedDeliveryDate: string;
    status: 'pending' | 'picking' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    items: DistributionItem[];
    assignedWarehouse: string;
    trackingNumber?: string;
}

export interface DistributionItem {
    id: number;
    productId: number;
    productName: string;
    sku: string;
    quantityOrdered: number;
    quantityAllocated: number;
    quantityPicked: number;
    unitPrice: number;
    location: string;
}

export interface DistributionWorkflow {
    id: number;
    orderId: number;
    currentStage: 'allocation' | 'picking' | 'packing' | 'shipping';
    assignedTo?: string;
    startDateTime: string;
    estimatedCompletion: string;
    actualCompletion?: string;
    notes?: string;
}

export interface DistributionInventoryFilters {
    search?: string;
    status?: DistributionOrder['status'];
    priority?: DistributionOrder['priority'];
    warehouse?: string;
    dateRange?: {
        from: string;
        to: string;
    };
}