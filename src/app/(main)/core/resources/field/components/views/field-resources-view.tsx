"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Plus, Search, X } from "lucide-react";
import { createNewFieldResource, createNewFreshServiceFieldResource, disassociateFieldResource, getAllFieldAgent, getAllFieldResource, getAllResources, getLimitedAgents, getMobileResources, getUserAccessPermissions, searchFieldResource, updateFieldResource } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { toast } from "sonner";
import { FieldResourceTable } from "../../helper/field-resource-data-table";
import { FiledResourceColumns } from "../../helper/field-resources-columns";
import { UpdateFieldResourceDialog } from "../../helper/update-field-resources-dialog";
import { CreateFieldResourceDialog } from "../../helper/create-field-resource-dialog";
import { DisaasociateFieldResourceDialog } from "../../helper/disassociate-field-resource-dialog";
import { getThirdPartyInvSync } from "../../lib/field-resource-utils";



export function FieldResourcesView() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any[]>([]);
    const [total, setTotal] = useState(0);
    const [shimmering, setShimmering] = useState(false);
    const token = authUtils.getToken() || "";

    const [editOpen, setEditOpen] = useState(false);
    const [editRow, setEditRow] = useState<any>(null);

    const [createOpen, setCreateOpen] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchDescription, setSearchDescription] = useState("");
    const [creating, setCreating] = useState(false);
    const [allFieldAgents, setAllFieldAgents] = useState<any[]>([]);
    const [allResources, setAllResources] = useState<any[]>([]);
    const [mobileResources, setMobileResources] = useState<any[]>([]);
    const [limitedAgents, setLimitedAgents] = useState<any[]>([]);
    // holds dropdown options
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteFieldResource, setDeleteFieldResource] = useState<{
        id: number;
        resource: string;
        field_Agent: string | undefined;
        field_agent_id: number
    } | null>(null);
    // holds selected value
    const [searchType, setSearchType] = useState<string | null>(null);
    const [searchAllResource, setSearchAllResource] = useState<string | null>(null);
    const [invThirdPartySync, setInvThirdPartySync] = useState(false);
    // const isThirdPartyInvSync = Boolean(getThirdPartyInvSync());


    useEffect(() => {
        async function load() {
            setShimmering(true);
            const res = await getAllFieldResource(token, page);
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

                const allFieldAgent = await getAllFieldAgent(token);
                const allResource = await getAllResources(token);
                const mobileResource = await getMobileResources(token);
                const limitedagent = await getLimitedAgents(token);

                setAllFieldAgents(allFieldAgent?.data ?? []);
                setAllResources(allResource?.data?.[0] ?? []);
                setLimitedAgents(limitedagent?.data ?? []);
                setMobileResources(mobileResource?.data?.[0] ?? []);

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
            const res = await getAllFieldResource(token, page);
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
        let createdResp;
        try {
            if (invThirdPartySync) createdResp = await createNewFreshServiceFieldResource(payload, token);
            else createdResp = await createNewFieldResource(payload, token);
            if (createdResp.status) {
                const res = await getAllFieldResource(token, page);
                const mobileResource = await getMobileResources(token);
                const limitedagent = await getLimitedAgents(token);
                setLimitedAgents(limitedagent?.data ?? []);
                setMobileResources(mobileResource?.data?.[0] ?? []);
                setData(res.data?.[0]?.results ?? []);

                toast.success("New Field Resource created successfully");
                return true; // SUCCESS
            } else {
                const parsed = JSON.parse(createdResp.error.message);
                const errorMsg = parsed.error?.msg;
                const errorCode = parsed.error?.error_code;
                if (errorCode === 3258)
                    toast.error(errorMsg);
                else
                    toast.error("Failed to create resources");
                setCreateOpen(false);
                return false;
            }
        } catch (error) {
            toast.error("Failed to create field resource");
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

    const handleUpdate = async (formData: {
        invresource_id?: number | null;
        field_agent_id?: number | null;
        id?: string | number | null;
    }) => {
        setUpdating(true);
        try {
            const updatedResp = await updateFieldResource(formData, token);
            if (updatedResp.status) {
                const res = await getAllFieldResource(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("Field Resource updated successfully");
                setEditOpen(false);
                setUpdating(false);

            } else {
                if (updatedResp.error.error_code === 3196 || updatedResp.error.error_code === 3258)
                    toast.error(updatedResp.error.msg);
                else
                    toast.error("Failed to delete service catalog");
                setUpdating(false);

            }
        } catch (error) {
            toast.error("Failed to update field resource");
        } finally {
            setUpdating(false);
        }
    };
    const fieldAgentOptions: ComboBoxOption[] =
        allFieldAgents?.map((agent) => ({
            value: String(agent.user_id),
            label: agent.user__full_name,
        })) ?? [];

    const allResourceOptions: ComboBoxOption[] =
        allResources?.map((agent) => ({
            value: String(agent.id),
            label: agent.name,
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
        const res = await getAllFieldResource(token, page);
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
                field_agent: searchType || "",
                invresource: searchAllResource || "",
            };

            const res = await searchFieldResource(payload, page, token);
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
            id: row.id,
            resource: row.inv_resource_detail?.[0]?.name,
            field_Agent: row.field_agent_detail?.[0]?.full_name,
            field_agent_id: row.field_agent_detail?.[0].id
        });
        setDeleteOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deleteFieldResource) return;
        setDeleting(true);
        const payload = {
            id: deleteFieldResource.id,
            field_agent_id: deleteFieldResource.field_agent_id
        }

        try {
            const deletedData = await disassociateFieldResource(token, payload);
            if (deletedData.status) {
                const res = await getAllFieldResource(token, page);
                setData(res.data?.[0]?.results ?? []);
                toast.success("Field Resource deleted successfully");
                setDeleteOpen(false)

            } else {
                if (deletedData.error.error_code === 3279)
                    toast.error(deletedData.error.msg);
                else
                    toast.error("Failed to delete service catalog");

            }
        } catch (err) {
            toast.error("Failed to delete service catalog");
        } finally {
            setDeleting(false);
        }
    };


    const columns = FiledResourceColumns(handleEdit, handleDeleteClick, !invThirdPartySync);

    return (
        <div className="flex flex-col space-y-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 w-full">

                <div className="flex flex-col md:flex-row gap-4">
                    <ComboBox
                        options={fieldAgentOptions}
                        value={searchType}
                        onChange={setSearchType}
                        placeholder="Select Field Agent"
                        width={200}
                    />

                    <ComboBox
                        options={allResourceOptions}
                        value={searchAllResource}
                        onChange={setSearchAllResource}
                        placeholder="Select Resource"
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
                <Button onClick={() => setCreateOpen(true)} className="cursor-pointer " disabled={invThirdPartySync && mobileResources.length === 0}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Field Resource
                </Button>
            </div>

            <div className="" >
                <div className="" />
                <FieldResourceTable
                    columns={columns}
                    data={data}
                    page={page}
                    pageSize={10}
                    total={data.length}
                    onPageChange={setPage}
                    loading={shimmering}
                />

                <UpdateFieldResourceDialog
                    open={editOpen}
                    onClose={() => {
                        setEditOpen(false);
                        setEditRow(null);
                    }}
                    initialData={{

                        id: editRow?.id,
                        agent: editRow?.field_agent_detail?.[0]?.id,
                        agent_name: editRow?.field_agent_detail?.[0]?.full_name,

                        resource: editRow?.inv_resource_detail?.[0]?.id,
                        resource_name: editRow?.inv_resource_detail?.[0]?.name,
                    }}
                    agents={limitedAgents}
                    mobileResource={mobileResources}
                    onUpdate={handleUpdate}
                    loading={updating}
                />

                <CreateFieldResourceDialog
                    open={createOpen}
                    onClose={() => setCreateOpen(false)}
                    agents={limitedAgents}
                    mobileResource={mobileResources}
                    onCreate={handleCreate}
                    loading={creating}
                />

                <DisaasociateFieldResourceDialog
                    open={deleteOpen}
                    agentName={deleteFieldResource?.field_Agent}
                    resourceName={deleteFieldResource?.resource}
                    onCancel={() => setDeleteOpen(false)}
                    onConfirm={handleConfirmDelete}
                    loading={deleting}
                />
            </div>

        </div>

    );
}

