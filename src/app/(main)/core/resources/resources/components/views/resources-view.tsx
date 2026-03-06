"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Plus, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { TableView } from "../../helper/resource-data-table";
import { resourceColumns } from "../../helper/resources-columns";
import { Resource } from "../../types/resources";
import { createNewFreshServiceResource, createNewResource, getAllInvLocation, getAllInvResourceType, getAllResources, getUserAccessPermissions, searchResource, updateResource } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { ResourceQuantityDrawer } from "../../helper/resource-quantity-drawer";
import { UpdateResourcesDialog } from "../../helper/update-resources-dialog";
import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { CreateResourceDialog } from "../../helper/create-resource-dialog";
import { toast } from "sonner";
import { getThirdPartyInvSync, getWarehouseManagerStatus } from "../../lib/resources-utils";






export function ResourcesView() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [shimmering, setShimmering] = useState(false);
    const token = authUtils.getToken() || "";
    const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const [editOpen, setEditOpen] = useState(false);
    const [editRow, setEditRow] = useState<any>(null);
    const [resourceTypes, setResourceTypes] = useState<any[]>([]);
    const [locations, setLocations] = useState<any[]>([]);
    const [createOpen, setCreateOpen] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchResourceId, setSearchResourceId] = useState("");
    const [searchNameOrResourceId, setSearchNameOrResourceId] = useState("");
    const [searchType, setSearchType] = useState<string | null>(null);
    const [searchLocation, setSearchLocation] = useState<string | null>(null);
    const [isWarehouseManager, setIsWarehouseManager] = useState(false);
    const [invThirdPartySync, setInvThirdPartySync] = useState(false);

    // const isThirdPartyInvSync = Boolean(getThirdPartyInvSync());
    useEffect(() => {
        async function load() {
            setShimmering(true);
            const isWarehouse = getWarehouseManagerStatus();
            setIsWarehouseManager(isWarehouse);
            const res = await getAllResources(token, page);
            const list = res.data?.[0]?.results ?? [];
            setData(list);
            setTotal(list?.length ?? 0);
            setShimmering(false);
        }
        load();
    }, [page, token]);

    useEffect(() => {
        async function loadTypes() {
            setShimmering(true);
            try {
                const permissionsRes = await getUserAccessPermissions(token);
                if (permissionsRes.status && permissionsRes.data?.[0]) {
                    const invThirdParty = permissionsRes.data[0].inventory_third_party_sync ?? false;
                    setInvThirdPartySync(invThirdParty);
                }
            } catch (err: any) {
                console.error("Failed to fetch permissions:", err);
                toast.error("Failed to fetch user permissions");
            }
            try {

                const res = await getAllInvResourceType(token);
                const location = await getAllInvLocation(token);
                const list = res?.data?.[0] ?? [];
                const locationList = location?.data?.[0] ?? [];
                setResourceTypes(list);
                setLocations(locationList);
            } catch (e) {
                console.error("Failed to load resource types", e);
            } finally {
                setShimmering(false);
            }
        }

        if (token) {
            loadTypes();
        }
    }, [token]);


    useEffect(() => {
        // if BOTH filters are empty → reload original list
        if (!searchNameOrResourceId && !searchType) {
            loadAllData();
        }
    }, [searchType, searchNameOrResourceId]);

    const loadAllData = async () => {
        try {
            setShimmering(true);
            const res = await getAllResources(token, page);
            const list = res.data?.[0]?.results ?? [];
            setData(list);
            setTotal(list.length);
        } finally {
            setShimmering(false);
        }
    };


    const handleCreate = async (payload: any) => {
        setCreateOpen(true);
        let createdData;
        try {
            if (invThirdPartySync || isWarehouseManager) createdData = await createNewFreshServiceResource(payload, token)
            else createdData = await createNewResource(payload, token);
            if (createdData.status) {
                const res = await getAllResources(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("New Resource created successfully");
                return true; // SUCCESS
            } else {
                const parsed = JSON.parse(createdData.error.message);
                const errorMsg = parsed.error?.msg;
                const errorCode = parsed.error?.error_code;
                if (errorCode === 3150)
                    toast.error(errorMsg);
                else
                    toast.error("Failed to create resources");
                setCreateOpen(false);
                return false;
            }
        } catch (error) {
            toast.error("Failed to create resource");
            return false; // FAILURE
        } finally {
            setCreateOpen(false);
        }
    };

    const handleOpenQuantity = (resource: Resource) => {
        setSelectedResource(resource);
        setDrawerOpen(true);
    };

    const handleEdit = (row: any) => {
        setEditRow({ ...row });
        setEditOpen(true);
    };

    const typeOptions: ComboBoxOption[] =
        resourceTypes?.map((t) => ({
            value: String(t.id),
            label: t.name,
        })) ?? [];

    const columns = resourceColumns(handleEdit, handleOpenQuantity, data, invThirdPartySync, !isWarehouseManager);

    const handleUpdate = async (formData: {
        name: string;
        description: string | null;
        invresource_type?: number | null;
        location_id?: number | null;
        id?: string | number | null;
        resource_id?: string | number | null;
    }) => {
        setUpdating(true);
        try {
            const updatedResp = await updateResource(formData.id!, formData, token);
            if (updatedResp.status) {
                const res = await getAllResources(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("Resource updated successfully");
                setEditOpen(false);
            } else {
                const parsed = JSON.parse(updatedResp.error.message);
                const errorMsg = parsed.error?.msg;
                const errorCode = parsed.error?.error_code;
                if (errorCode === 3150)
                    toast.error(errorMsg);
                else
                    toast.error("Failed to update resources");
                setCreateOpen(false);
                return false;
            }
        } catch (error) {
            toast.error("Failed to update resource");
        } finally {
            setUpdating(false);
        }
    };


    const handleClear = async () => {

        const hasFilters = searchNameOrResourceId || searchType;

        if (!hasFilters) return;
        setSearchName("");
        setSearchResourceId("");
        setSearchNameOrResourceId("")
        setSearchType(null);
        setSearchLocation(null);

        // reload original list
        const res = await getAllResources(token, page);
        setData(res.data?.[0]?.results ?? []);
    };

    const handleSearch = async () => {

        if (!searchNameOrResourceId && !searchType) {
            toast.error("Please provide any search criteria");
            return;
        }
        try {
            setShimmering(true);

            const payload = {
                // name: searchName || "",
                // resource_id: searchResourceId || "",
                search_text: searchNameOrResourceId.trim() || "",
                invresource_type: searchType ? Number(searchType) : "",
                location_id: searchLocation ? Number(searchLocation) : "",
            };


            const res = await searchResource(payload, page, token);

            const list = res.data?.[0]?.results ?? [];

            setData(list);
            setTotal(list.length);
        } catch (e) {
            toast.error("Search failed");
        } finally {
            setShimmering(false);
        }
    };

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 w-full">

                {/* LEFT SIDE → stays left */}
                <div className="flex flex-col md:flex-row gap-4">
                    <Input
                        placeholder="Enter Name or Resource Id"
                        value={searchNameOrResourceId}
                        onChange={(e) => setSearchNameOrResourceId(e.target.value)}
                        className="md:w-[220px] w-180"
                    />

                    <ComboBox
                        options={typeOptions}
                        value={searchType}
                        onChange={setSearchType}
                        width={200}
                        placeholder="Select Resource Type"
                    />


                    <div className="flex gap-2">
                        <Button onClick={handleSearch} className="min-w-[120px] cursor-pointer">
                            <Search className="mr-2 h-4 w-4" />
                            Search
                        </Button>

                        <Button variant="outline" onClick={handleClear} className="h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm cursor-pointer ">
                            <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Reset</span>
                        </Button>

                    </div>
                </div>

                {!isWarehouseManager && <Button onClick={() => setCreateOpen(true)} className="cursor-pointer ">
                    <Plus className="mr-2 h-4 w-4" />
                    Add New Resource
                </Button>}
            </div>

            <div className="" >
                <div className="" />
                <TableView
                    columns={columns}
                    data={data}
                    page={page}
                    pageSize={10}
                    total={data.length}
                    onPageChange={setPage}
                    loading={shimmering}
                />

                <ResourceQuantityDrawer
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    resource={selectedResource}
                />

                <UpdateResourcesDialog
                    open={editOpen}
                    onClose={() => {
                        setEditOpen(false);
                        setEditRow(null); // prevent stale reference
                    }}
                    initialData={{
                        name: editRow?.name,
                        description: editRow?.description,
                        id: editRow?.id,
                        type: editRow?.res_type_detail?.id,
                        location: editRow?.location_detail?.id,
                        resource_id: editRow?.resource_id,
                    }}
                    resourceTypes={resourceTypes}
                    locations={locations}
                    onUpdate={handleUpdate}
                    loading={updating}
                />
                <CreateResourceDialog
                    open={createOpen}
                    onClose={() => setCreateOpen(false)}
                    invThirdParty={!invThirdPartySync}
                    isWarehouseManager={isWarehouseManager}
                    resourceTypes={resourceTypes}
                    locations={locations}
                    onCreate={handleCreate}
                    loading={updating}
                />

            </div>

        </div>

    );
}

