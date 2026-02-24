
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Search, X } from "lucide-react";
import { createWarehouseMapping, getLimitedAgents, disassociateWarehouseMapping, getManager, getWarehouseLocation, getWareHouseswithManager, searchWareHousewWthManaget } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { toast } from "sonner";
import { WarehouseMappingColumn } from "../../helper/warehouse-mapping-column";
import { WarehouseMappingTable } from "../../helper/field-resource-data-table";
import { CreateWarehouseMappingDialog } from "../../helper/create-field-resource-dialog";
import { DisaasociatewarehouseMappingDialog } from "../../helper/disassociate-field-resource-dialog";


export function WarehouseResourcesView() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [shimmering, setShimmering] = useState(false);
    const token = authUtils.getToken() || "";

    const [createOpen, setCreateOpen] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchDescription, setSearchDescription] = useState("");
    const [creating, setCreating] = useState(false);
    const [allWareHouseLocation, setAllWareHouseLocation] = useState<any[]>([]);
    const [allManager, setAllManager] = useState<any[]>([]);

    const [limitedAgents, setLimitedAgents] = useState<any[]>([]);
    // holds dropdown options
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteFieldResource, setDeleteFieldResource] = useState<{
        warehouse_manager_id: number | null;
        warehouse_manager_name: string;
    } | null>(null);
    // holds selected value
    const [searchType, setSearchType] = useState<string | null>(null);
    const [searchAllResource, setSearchAllResource] = useState<string | null>(null);


    useEffect(() => {
        async function load() {
            setShimmering(true);
            const res = await getWareHouseswithManager(token, page);
            const list = res.data?.[0].results ?? [];
            setData(list);
            setTotal(list?.length ?? 0);
            setShimmering(false);
        }
        load();
    }, [page, token]);


    useEffect(() => {
        async function loadTypes() {
            try {
                setShimmering(true);
                const allFieldAgent = await getWarehouseLocation(token);
                const allResource = await getManager(token);

                const limitedagent = await getLimitedAgents(token);
                setAllWareHouseLocation(allFieldAgent?.data ?? [])


                setAllManager(allResource?.data ?? []);


                setLimitedAgents(limitedagent?.data ?? []);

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
        if (!searchType && !searchAllResource) {
            loadAllData();
        }
    }, [searchType, searchAllResource]);

    const loadAllData = async () => {
        try {
            setShimmering(true);
            const res = await getWareHouseswithManager(token, page);
            const list = res.data?.[0]?.results ?? [];
            setData(list);
            setTotal(list.length);
        } finally {
            setShimmering(false);
        }
    };

    const handleCreate = async (payload: any) => {
        setCreateOpen(true);
        setCreating(true);
        try {

            await createWarehouseMapping(payload, token);
            const res = await getWareHouseswithManager(token, page);
            setData(res.data?.[0]?.results ?? []);

            toast.success("New Field Resource created successfully");
            return true; // SUCCESS
        } catch (error) {
            toast.error("Failed to create field resource");
            return false; // FAILURE
        } finally {
            setCreateOpen(false);
            setCreating(false);
        }
    };


    const warehousetOptions: ComboBoxOption[] =
        allWareHouseLocation?.map((agent) => ({
            value: String(agent.id),
            label: agent.name,
        })) ?? [];

    const managerOptions: ComboBoxOption[] =
        allManager?.map((agent) => ({
            value: String(agent.warehouse_manager_id),
            label: agent.user__full_name,
        })) ?? [];



    const handleClear = async () => {
        // check if anything is actually filled
        const hasFilters =
            searchName ||
            searchDescription ||
            searchType ||
            searchAllResource;

        // if nothing to clear → don't call API again
        if (!hasFilters) return;

        // clear fields
        setSearchName("");
        setSearchDescription("");
        setSearchType(null);
        setSearchAllResource(null);

        // reload original data
        const res = await getWareHouseswithManager(token, page);
        setData(res.data?.[0]?.results ?? []);
    };

    const handleSearch = async () => {
        if (!searchType && !searchAllResource) {
            toast.error("Please provide any search criteria");
            return;
        }

        try {
            setShimmering(true);

            const payload = {
                warehouse_id: searchType ? Number(searchType) : null,
                warehouse_manager_id: searchAllResource ? Number(searchAllResource) : null,
            };

            const res = await searchWareHousewWthManaget(payload, page, token);
            const list = res.data?.[0]?.results ?? [];

            setData(list);
            setTotal(list.length);
        } catch (e) {
            toast.error("Search failed");
        } finally {
            setShimmering(false);
        }
    };




    const handleDeleteClick = (row: any) => {
        setDeleteFieldResource({
            warehouse_manager_id: row.warehouse_manager_id,
            warehouse_manager_name: row.warehouse_manager_name,
        });
        setDeleteOpen(true);
    };

    const handleConfirmDelete = async (selectedWarehouseIds: number[]) => {
        if (!deleteFieldResource) return;
        setDeleting(true);
        const payload = {
            warehouse_id: selectedWarehouseIds,
            warehouse_manager_id: deleteFieldResource.warehouse_manager_id,
            is_active: false
        }
        try {
            const deletedData = await disassociateWarehouseMapping(token, payload);
            if (deletedData.status) {
                const res = await getWareHouseswithManager(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("Warehouse disassociated successfully");
                setDeleteOpen(false)

            } else {
                if (deletedData.error.error_code === 3279)
                    toast.error(deletedData.error.msg);
                else
                    toast.error("Failed to disassociate Warehouse");

            }
        } catch (err) {
            toast.error("Failed to disassociate Warehouse");
        } finally {
            setDeleting(false);
        }
    };


    const columns = WarehouseMappingColumn(handleDeleteClick);

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 w-full">

                <div className="flex flex-col md:flex-row gap-4">
                    <ComboBox
                        options={warehousetOptions}
                        value={searchType}
                        onChange={(val) => setSearchType(val)}
                        placeholder="Select Warehouse"
                        width={200}
                    />

                    <ComboBox
                        options={managerOptions}
                        value={searchAllResource}
                        onChange={(val) => setSearchAllResource(val)}
                        placeholder="Select Warehouse Manager"
                        width={200}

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

                <Button onClick={() => setCreateOpen(true)} className="cursor-pointer ">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Warehouse Manager
                </Button>
            </div>

            <div className="" >
                <div className="" />
                <WarehouseMappingTable
                    columns={columns}
                    data={data}
                    page={page}
                    pageSize={10}
                    total={data.length}
                    onPageChange={setPage}
                    loading={shimmering}
                />


                <CreateWarehouseMappingDialog
                    open={createOpen}
                    onClose={() => setCreateOpen(false)}
                    agents={allManager}
                    mobileResource={allWareHouseLocation}
                    onCreate={handleCreate}
                    loading={creating}
                />

                <DisaasociatewarehouseMappingDialog
                    open={deleteOpen}
                    warehouseMaster={allWareHouseLocation}
                    managerID={deleteFieldResource?.warehouse_manager_id ?? null}
                    onCancel={() => setDeleteOpen(false)}
                    onConfirm={handleConfirmDelete}
                    loading={deleting}
                />
            </div>

        </div>

    );
}

