/**
 * Types for the Product Catalog module
 */

export interface Product {
    id: number;
    name: string;
    description: string;
    sku: string;
    category: string;
    price: number;
    supplier: string;
    isActive: boolean;
}

export interface ProductCatalogFilters {
    search?: string;
    category?: string;
    supplier?: string;
    priceRange?: { min: number; max: number };
}