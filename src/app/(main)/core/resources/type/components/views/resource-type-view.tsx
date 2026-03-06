
"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Cross, CrossIcon, Plus, Search, X } from "lucide-react";
import { createNewResourceType, getAllResourceType, getUserAccessPermissions, searchResourceType, updateResourceType } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ResourceTypeTable } from "../../helper/resource-type-table";
import { resourceTypeColumns } from "../../helper/resource-type-column";
import { Resource, RESOURCE_TYPES } from "../../types/resource-type";
import { UpdateResourceTypeDialog } from "../../helper/update-resource-type-dialog";
import { CreateResourceTypeDialog } from "../../helper/create-resource-type-dialog";
import { getThirdPartyInvSync, getWarehouseManagerStatus } from "../../lib/resource-type-utils";



export function ResourceTypeView() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [shimmering, setShimmering] = useState(false);
    const token = authUtils.getToken() || "";

    // const crmType = getCrmType();

    const [isWarehouseManager, setIsWarehouseManager] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [editRow, setEditRow] = useState<any>(null);

    const [locations, setLocations] = useState<any[]>([]);
    const [createOpen, setCreateOpen] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchDescription, setSearchDescription] = useState("");
    const [creating, setCreating] = useState(false);
    const [searchNameOrDescription, setSearchNameOrDescription] = useState("");

    const [searchLocation, setSearchLocation] = useState<string | null>(null);
    // holds dropdown options

    // holds selected value
    const [searchType, setSearchType] = useState<string | null>(null);
    const [invThirdPartySync, setInvThirdPartySync] = useState(false);
    // const isThirdPartyInvSync = Boolean(getThirdPartyInvSync());

    useEffect(() => {
        async function load() {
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
                const isWarehouse = getWarehouseManagerStatus();
                console.log("ISWAREHOUSE", isWarehouse,)
                setIsWarehouseManager(isWarehouse ?? false);
            } catch (err: any) {
                console.error("Failed to determine warehouse manager status:", err);
            }
            try {
                const res = await getAllResourceType(token, page);
                const list = res.data?.[0]?.results ?? [];
                setData(list);
                setTotal(list?.length ?? 0);
                setShimmering(false);
            } catch (err: any) {
                console.error("Failed to fetch permissions:", err);
                toast.error("Failed to fetch data");
            }
        }
        load();
    }, [page, token]);

    useEffect(() => {
        // if BOTH filters are empty → reload original list
        if (!searchNameOrDescription && !searchType) {
            loadAllData();
        }
    }, [searchNameOrDescription, searchType]);

    const loadAllData = async () => {
        try {
            setShimmering(true);
            const res = await getAllResourceType(token, page);
            const list = res.data?.[0]?.results ?? [];
            setData(list);
            setTotal(list.length);
        } finally {
            setShimmering(false);
        }
    };


    const handleCreate = async (payload: any) => {
        setCreateOpen(true);
        console.log("Creating with payload:", payload);
        setCreating(true);
        try {

            const createdData = await createNewResourceType(payload, token);
            if (createdData.status) {
                const res = await getAllResourceType(token, page);
                setData(res.data?.[0]?.results ?? []);

                toast.success("New Resource Type created successfully");
                return true;

            } else {
                const parsed = JSON.parse(createdData.error.message);
                const errorMsg = parsed.error?.msg;
                const errorCode = parsed.error?.error_code;
                if (errorCode === 3128)
                    toast.error(errorMsg);
                else
                    toast.error("Failed to create resource type");
                setCreating(false);
                return false;
            }
        } catch (error) {
            toast.error("Failed to create resource type");
            return false; // FAILURE
        } finally {
            setCreateOpen(false);
            setCreating(false);
        }
    };


    const handleEdit = (row: any) => {
        setEditRow({ ...row });
        setEditOpen(true);
    };

    const columns = resourceTypeColumns(handleEdit, !invThirdPartySync, isWarehouseManager);

    const handleUpdate = async (formData: {
        name: string;
        description: string | null;
        resource_type?: string | null;
        id?: string | number | null;
    }) => {
        console.log("Updating with data:", formData);
        setUpdating(true);
        try {
            const updatedResp = await updateResourceType(formData.id!, formData, token);
            if (updatedResp.status) {
                const res = await getAllResourceType(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("Resource Type updated successfully");
                setEditOpen(false);
            } else {
                toast.error("Failed to update resource type");
            }
        } catch (error) {
            toast.error("Failed to update resource type");
        } finally {
            setUpdating(false);
        }
    };


    const handleClear = async () => {
        const hasFilters =
            searchNameOrDescription ||
            searchType;

        // if nothing to clear → don't call API again
        if (!hasFilters) return;

        setSearchName("");
        setSearchDescription("");
        setSearchNameOrDescription("")
        setSearchType(null);
        setSearchLocation(null);
        const res = await getAllResourceType(token, page);
        setData(res.data?.[0]?.results ?? []);
    };

    const handleSearch = async () => {
        if (!searchNameOrDescription && !searchType) {
            toast.error("Please provide any search criteria");
            return;
        }
        try {
            setShimmering(true);

            const payload = {
                // name: searchName || "",
                // description: searchDescription || "",
                search_text: searchNameOrDescription.trim() || "",
                ...(searchType && { resource_type: searchType.trim() }),
            };

            const res = await searchResourceType(payload, page, token);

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

                <div className="flex flex-col md:flex-row gap-4">
                    {/* <Input
                        placeholder="Name"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        className="md:w-[220px] w-180"
                    />

                    <Input
                        placeholder="Description"
                        value={searchDescription}
                        onChange={(e) => setSearchDescription(e.target.value)}
                        className="md:w-[220px] w-180"
                    /> */}
                    <Input
                        placeholder="Enter Name or Description"
                        value={searchNameOrDescription}
                        onChange={(e) => setSearchNameOrDescription(e.target.value)}
                        className="md:w-[220px] w-180"
                    />
                    <ComboBox
                        options={RESOURCE_TYPES}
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

                        <Button variant="outline" onClick={handleClear} className="min-w-[100px] cursor-pointer">
                            <X className="mr-2 h-4 w-4" />
                            Reset
                        </Button>

                    </div>
                </div>

                {(invThirdPartySync === false && isWarehouseManager === false) &&
                    <Button onClick={() => setCreateOpen(true)} className="cursor-pointer ">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New Resource Type
                    </Button>}
            </div>

            <div className="" >
                <div className="" />
                <ResourceTypeTable
                    columns={columns}
                    data={data}
                    page={page}
                    pageSize={10}
                    total={data.length}
                    onPageChange={setPage}
                    loading={shimmering}
                />

                <UpdateResourceTypeDialog
                    open={editOpen}
                    onClose={() => {
                        setEditOpen(false);
                        setEditRow(null);
                    }}
                    initialData={{
                        name: editRow?.name,
                        description: editRow?.description,
                        id: editRow?.id,
                        type: editRow?.resource_type
                            ? String(editRow.resource_type)
                            : null,
                    }}
                    resourceTypes={RESOURCE_TYPES}
                    locations={locations}
                    onUpdate={handleUpdate}
                    loading={updating}
                />
                <CreateResourceTypeDialog
                    open={createOpen}
                    onClose={() => setCreateOpen(false)}
                    resourceTypes={RESOURCE_TYPES}
                    onCreate={handleCreate}
                    loading={creating}
                    invThirdParty={invThirdPartySync}
                    isWarehouseManager={!isWarehouseManager}
                />

            </div>

        </div>

    );
}

