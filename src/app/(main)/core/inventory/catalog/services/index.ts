import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Product Catalog API services
 */
export const productCatalogServices = {
    // Future API calls for product catalog
    // getProductCatalog: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/inventory/catalog/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};