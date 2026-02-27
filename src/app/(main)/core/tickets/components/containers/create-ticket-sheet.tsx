"use client";
import * as React from "react";
import { Sheet } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ticket, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { SpinnerCustom } from "@/components/ui/spinner"
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { authUtils } from "@/lib/auth-utils";
import { cn } from "@/lib/utils";
import {
    getTicketPriorities,
    getAgentGroups,
    getTicketDropdownV2,
    searchRequestors,
    createTicket,
    getAgentsByGroup,
    getServiceCatalog,
    uploadFileAttachment,
    getAssetDropdown,
    getAssetTypes,
    getAssetsByTypeAndRequester,
    getTicketListFilterData,
    getChildTicketCount,
} from "../../services";
import { updateTicketDetails } from "../../[ticket_id]/services";
import type {
    TicketPriority,
    AgentType,
    RequesterType,
    PriorityType,
    StatusListItem,
    ChildTicketCountData,
} from "../../types/ticket";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import Image from "next/image";
import { Calendar24 } from "@/components/ui/calendar";
import { TagInput, Tag } from "@/components/ui/tag-input";
import FileUpload from '@/components/ui/file-upload';
import { AssetTable, Asset } from '../helpers/asset-table';
import { LocationPicker, LocationValue } from "@/components/ui/location-picker";
import { geocodeAddress } from "../../lib/geocode-utils";
import { set } from "date-fns";
import { StructuredLocationAddress } from "../../lib/geocode-utils";

interface CreateTicketSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: 'create' | 'edit';
    ticketData?: any;
    ticketId?: string | number;
    onUpdateSuccess?: (updatedTicket: any) => void; // Callback for successful updates
    onTicketUpdate?: (updatedTicket: any) => void; // Callback to update parent ticket state
    onCreateSuccess?: () => void; // Callback for successful ticket creation
}

export function CreateTicketSheet({ open, onOpenChange, mode = 'create', ticketData, ticketId, onUpdateSuccess, onTicketUpdate, onCreateSuccess }: CreateTicketSheetProps) {

    // Form state
    const [subject, setSubject] = React.useState('');
    const SUBJECT_MAX_LENGTH = 100;
    const DESCRIPTION_MAX_LENGTH = 1000;
    const [description, setDescription] = React.useState('');
    const [selectedRequester, setSelectedRequester] = React.useState<RequesterType | null>(null);
    const [selectedAgent, setSelectedAgent] = React.useState<AgentType | null>(null);
    const [selectedPriority, setSelectedPriority] = React.useState<PriorityType | null>(null);

    // Asset table state and search/pagination
    const [assets, setAssets] = React.useState<Asset[]>([]);
    const [selectedAssetIds, setSelectedAssetIds] = React.useState<number[]>([]);
    const [loadingAssets, setLoadingAssets] = React.useState(false);
    const [searchText, setSearchText] = React.useState("");
    const [page, setPage] = React.useState(1);
    const [totalPages, setTotalPages] = React.useState(1);

    // Skills and Ticket Type state
    const [selectedSkill, setSelectedSkill] = React.useState<any>(null);
    const [selectedTicketType, setSelectedTicketType] = React.useState<any>(null);

    // Options for ComboBoxes
    const [priorities, setPriorities] = React.useState<PriorityType[]>([]);
    const [agents, setAgents] = React.useState<AgentType[]>([]); // Current agent options
    const [defaultAgents, setDefaultAgents] = React.useState<AgentType[]>([]); // Default agent options
    const [requesterOptions, setRequesterOptions] = React.useState<RequesterType[]>([]);

    // Ticket creation dropdown data
    const [ticketDropdownData, setTicketDropdownData] = React.useState<any>(null);

    // Group selection state
    const [selectedGroup, setSelectedGroup] = React.useState<{ group_id: string; name: string } | null>(null);
    const [loadingAgentsByGroup, setLoadingAgentsByGroup] = React.useState(false);

    // Loading states
    const [loadingRequester, setLoadingRequester] = React.useState(false);
    const [loadingSubmit, setLoadingSubmit] = React.useState(false);

    // Search state for requester
    const [requesterSearch, setRequesterSearch] = React.useState('');

    // Preferred date/time state
    const [preferredDateTime, setPreferredDateTime] = React.useState<Date | null>(null);

    // Ticket Status state (for edit mode)
    const [selectedStatus, setSelectedStatus] = React.useState<string | null>(null);
    const [statusList, setStatusList] = React.useState<StatusListItem[]>([]);
    const [childTicketCountData, setChildTicketCountData] = React.useState<ChildTicketCountData | null>(null);
    const [warningMessage, setWarningMessage] = React.useState<string | null>(null);
    const [loadingStatusData, setLoadingStatusData] = React.useState(false);

    // Tags state
    const [tags, setTags] = React.useState<Tag[]>([]);

    // Service Catalog state
    const [serviceCatalog, setServiceCatalog] = React.useState<any[]>([]);
    const [selectedServiceCatalog, setSelectedServiceCatalog] = React.useState<any>(null);


    // Location Picker state
    const [location, setLocation] = React.useState<LocationValue | null>(null);
    const [structuredLocation, setStructuredLocation] = React.useState<any>(null);

    // File upload state
    const [files, setFiles] = React.useState<File[]>([]);

    // Payment-related state
    const [isPaymentRequired, setIsPaymentRequired] = React.useState(false);
    const [paymentType, setPaymentType] = React.useState<'Full' | 'Partial'>('Full');
    const [advanceAmount, setAdvanceAmount] = React.useState('');
    const [remainingAmount, setRemainingAmount] = React.useState('');
    const [postWorkOrderCompletion, setPostWorkOrderCompletion] = React.useState(false);
    const [paymentAmount, setPaymentAmount] = React.useState('');

    // Asset Type state
    const [assetTypes, setAssetTypes] = React.useState<any[]>([]);
    const [selectedAssetType, setSelectedAssetType] = React.useState<any>(null);
    const [loadingAssetTypes, setLoadingAssetTypes] = React.useState(false);

    // Asset by type/requester state
    const [assetsByType, setAssetsByType] = React.useState<any[]>([]);
    const [loadingAssetsByType, setLoadingAssetsByType] = React.useState(false);
    const [selectedAssetByType, setSelectedAssetByType] = React.useState<any>(null);
    // Asset accordion state for edit mode
    const [assetAccordionOpen, setAssetAccordionOpen] = React.useState(false);

    const token = authUtils.getToken();
    if (!token) {
        return null;
    }

    const safeString = (val?: string | null) => val ?? "";
    const isEditMode = mode === 'edit';
    const isCreateMode = mode === 'create' || !mode;


    // Calculate payment values based on selection
    React.useEffect(() => {
        if (!isPaymentRequired) {
            setAdvanceAmount('');
            setRemainingAmount('');
            setPostWorkOrderCompletion(false);
            setPaymentAmount('');
            return;
        }
        const totalCost = selectedServiceCatalog?.total_cost ? Number(selectedServiceCatalog.total_cost) : null;
        if (paymentType === 'Partial') {
            if (totalCost !== null) {
                // Service catalog selected: paymentAmount = totalCost, remaining = totalCost - advance
                const adv = Number(advanceAmount) || 0;
                const rem = Math.max(totalCost - adv, 0);
                setPaymentAmount(String(totalCost));
                setRemainingAmount(String(rem));
            } else {
                // No catalog: both fields editable, paymentAmount = adv + rem
                const adv = Number(advanceAmount) || 0;
                const rem = Number(remainingAmount) || 0;
                setPaymentAmount(String(adv + rem));
            }
            setPostWorkOrderCompletion(false);
        } else {
            // Full payment
            if (totalCost !== null) {
                setPaymentAmount(String(totalCost));
                setRemainingAmount('0');
            } else {
                // No catalog: paymentAmount editable, remaining = 0
                setRemainingAmount('0');
            }
        }
    }, [isPaymentRequired, paymentType, advanceAmount, remainingAmount, selectedServiceCatalog]);

    // Debounce timer ref for requester search
    const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    // Check if form is valid (all required fields filled) - same validation for both create and edit modes
    const isFormValid = subject.trim() && description.trim() && selectedRequester && selectedAgent && selectedPriority;
    
    // Extended validation for edit mode - location is mandatory
    const isEditFormValid = isEditMode 
        ? (isFormValid && location !== null && !!location.address?.trim())
        : isFormValid;
    // Fetch priorities and agents on mount
    React.useEffect(() => {
        if (!token || !open) return;

        const fetchData = async () => {
            try {
                // Fetch priorities
                const prioritiesResponse = await getTicketPriorities(token);
                if (prioritiesResponse.status && prioritiesResponse.data?.[0]?.result) {
                    setPriorities(prioritiesResponse.data[0].result);
                }

                // Fetch agents (default)
                const agentsResponse = await getAgentGroups(token);
                if (agentsResponse.status && agentsResponse.data?.[0]) {
                    const agentList = agentsResponse.data[0] as AgentType[];
                    setAgents(agentList);
                    setDefaultAgents(agentList);
                }

                // Fetch ticket dropdown data
                const dropdownResponse = await getTicketDropdownV2(token);
                if (dropdownResponse.status && dropdownResponse.data?.[0]) {
                    setTicketDropdownData(dropdownResponse.data[0]);
                }

                // Fetch service catalog
                const catalogResponse = await getServiceCatalog(token);
                if (catalogResponse.status && catalogResponse.data?.[0]?.result) {
                    setServiceCatalog(catalogResponse.data[0].result);
                }

                // Fetch assets for asset accordion
                setLoadingAssets(true);
                const assetRes = await getAssetDropdown(token, {});
                if (assetRes.status && assetRes.data?.[0]?.results) {
                    setAssets(normalizeAssets(assetRes.data[0].results));
                } else {
                    setAssets([]);
                }
                setLoadingAssets(false);

                setLoadingAssetTypes(true);
                const assetTypeRes = await getAssetTypes(token);
                if (assetTypeRes.status && assetTypeRes.data?.[0]) {
                    setAssetTypes(assetTypeRes.data[0]);   // the array inside data[0]
                } else {
                    setAssetTypes([]);
                }

                setLoadingAssetTypes(false);
            } catch (error) {
                console.error('Error fetching data:', error);
                toastError("Failed to load form data. Please try again.");
            }
        };

        fetchData();
    }, [open]);

    // Prefill form data when in edit mode
    React.useEffect(() => {
        if (isEditMode && ticketData && open) {
            // Prefill basic fields
            setSubject(ticketData.name || '');
            setDescription(ticketData.description || '');
            
            // Parse and set tags
            if (ticketData.tags) {
                const tagsArray = ticketData.tags.split(',').map((tag: string) => ({
                    id: tag.trim(),
                    text: tag.trim()
                })).filter((tag: any) => tag.text);
                setTags(tagsArray);
            }
            
            // Set location if available - convert API format (street1/street2) to submission format (line1/line2)
            if (ticketData.location_address) {
                const addr = ticketData.location_address;
                
                // Convert API response format to StructuredLocationAddress format
                const normalizedLocation: StructuredLocationAddress = {
                    location_name: addr.location_name || '',
                    line1: addr.street1 || '', // Map street1 → line1
                    line2: addr.street2 || '', // Map street2 → line2
                    city: addr.city || '',
                    state: addr.state || '',
                    country: addr.country || '',
                    pincode: addr.pincode || '',
                    latitude: typeof addr.latitude === 'string' ? parseFloat(addr.latitude) : addr.latitude || 0,
                    longitude: typeof addr.longitude === 'string' ? parseFloat(addr.longitude) : addr.longitude || 0
                };
                
                const addressParts = [
                    normalizedLocation.location_name,
                    normalizedLocation.line1,
                    normalizedLocation.city,
                    normalizedLocation.pincode,
                    normalizedLocation.state,
                    normalizedLocation.country
                ].filter(part => part && part.toString().trim()); // Filter out empty parts
                
                const formattedAddress = addressParts.join(', ');
                setStructuredLocation({
                    ...normalizedLocation,
                    formatted_address: formattedAddress
                });
                // Set location value for LocationPicker display
                setLocation({
                    lat: normalizedLocation.latitude,
                    lng: normalizedLocation.longitude,
                    address: formattedAddress
                } as LocationValue);
            }
            
            // Handle associated assets - expand accordion and select assets
            if (ticketData.associated_assets && Array.isArray(ticketData.associated_assets) && ticketData.associated_assets.length > 0) {
                setAssetAccordionOpen(true); // Expand accordion
                const assetIds = ticketData.associated_assets.map((asset: any) => asset.id);
                setSelectedAssetIds(assetIds);
            }
        } else if (!open) {
            resetForm();
        }
    }, [isEditMode, ticketData, open]);
    
    // Additional effect to set dropdown selections after data is loaded
    React.useEffect(() => {
        if (isEditMode && ticketData && open && priorities.length > 0 && agents.length > 0) {
            // Set priority
            const priority = priorities.find((p: any) => p.name === ticketData.ticket_priority);
            if (priority) setSelectedPriority(priority);
            
            // Set agent/dispatcher
            const agent = agents.find((a: any) => a.email === ticketData.assign_dispatcher?.email);
            if (agent) setSelectedAgent(agent);
            
            // Set requester
            if (ticketData.requestor_info) {
                setSelectedRequester({
                    id: ticketData.requestor_info.id,
                    email: ticketData.requestor_info.email,
                    full_name: ticketData.requestor_info.full_name
                } as any);
            }
            
            // Set ticket type from dropdown data
            if (ticketDropdownData?.ticket_type_data) {
                const ticketType = ticketDropdownData.ticket_type_data.find(
                    (t: any) => t.name === ticketData.ticket_type
                );
                if (ticketType) setSelectedTicketType(ticketType);
            }
            
            // Set skill from dropdown data  
            if (ticketDropdownData?.skill_data) {
                const skill = ticketDropdownData.skill_data.find(
                    (s: any) => s.name === ticketData.skill
                );
                if (skill) setSelectedSkill(skill);
            }
            
            // Set service catalog from dropdown data
            if (serviceCatalog.length > 0 && ticketData.sc_name) {
                const catalog = serviceCatalog.find(
                    (c: any) => c.name === ticketData.sc_name
                );
                if (catalog) setSelectedServiceCatalog(catalog);
            }
        }
    }, [isEditMode, ticketData, open, priorities, agents, ticketDropdownData, serviceCatalog]);
    
    // Effect to handle asset accordion expansion and selection when assets are loaded
    const hasInitializedAssets = React.useRef(false);
    React.useEffect(() => {
        if (isEditMode && ticketData?.associated_assets && assets.length > 0 && !hasInitializedAssets.current) {
            // Find matching assets in the assets list and select them
            const matchingAssetIds: number[] = [];
            ticketData.associated_assets.forEach((associatedAsset: any) => {
                const foundAsset = assets.find((asset: Asset) => asset.id === associatedAsset.id);
                if (foundAsset) {
                    matchingAssetIds.push(foundAsset.id);
                }
            });
            
            if (matchingAssetIds.length > 0) {
                setSelectedAssetIds(matchingAssetIds);
                setAssetAccordionOpen(true);
            }
            hasInitializedAssets.current = true;
        }
        // Reset the flag when not in edit mode
        if (!isEditMode || !open) {
            hasInitializedAssets.current = false;
        }
    }, [isEditMode, ticketData, assets, open]);  // Handle requester search with debounce

    // Fetch status list and child ticket count when opening sheet in edit mode
    React.useEffect(() => {
        if (isEditMode && ticketData && open) {
            const fetchStatusAndChildData = async () => {
                setLoadingStatusData(true);
                try {
                    // Fetch status list from filter data API
                    const filterDataResponse = await getTicketListFilterData(token!);
                    if (filterDataResponse.status && filterDataResponse.data && Array.isArray(filterDataResponse.data)) {
                        const filterData = filterDataResponse.data[0];
                        if (filterData?.status_list && Array.isArray(filterData.status_list)) {
                            setStatusList(filterData.status_list);
                            
                            // Pre-populate selected status by matching with ticket_status
                            const matchedStatus = filterData.status_list.find(
                                (s: StatusListItem) => s.name === ticketData.ticket_status
                            );
                            if (matchedStatus) {
                                setSelectedStatus(matchedStatus.name);
                            }
                        }
                    }

                    // Fetch child ticket count
                    if (ticketData.id) {
                        const childCountResponse = await getChildTicketCount(token!, ticketData.id);
                        if (childCountResponse.status && childCountResponse.data && Array.isArray(childCountResponse.data)) {
                            const countData = childCountResponse.data[0];
                            setChildTicketCountData(countData);
                        }
                    }
                } catch (error) {
                    console.error('Failed to fetch status and child ticket data:', error);
                } finally {
                    setLoadingStatusData(false);
                }
            };

            fetchStatusAndChildData();
        } else if (!open || !isEditMode) {
            // Reset when sheet closes or not in edit mode
            setSelectedStatus(null);
            setStatusList([]);
            setChildTicketCountData(null);
            setWarningMessage(null);
        }
    }, [isEditMode, ticketData, open, token]);

    // Update warning message when status or child ticket data changes
    React.useEffect(() => {
        if (isEditMode && selectedStatus && childTicketCountData) {
            const isClosingStatus = selectedStatus === 'Closed' || selectedStatus === 'Resolved';
            
            if (isClosingStatus) {
                if (childTicketCountData.is_payment_pending) {
                    setWarningMessage('Payment is pending against this ticket, clicking on Update Ticket will close this ticket.');
                } else if (childTicketCountData.child_ticket_count > 0) {
                    const ticketWord = childTicketCountData.child_ticket_count === 1 ? 'ticket' : 'tickets';
                    setWarningMessage(`There are ${childTicketCountData.child_ticket_count} open Work Orders against this ticket. Clicking on Update Ticket will close both the parent ticket and child ${ticketWord}.`);
                } else {
                    setWarningMessage(null);
                }
            } else {
                setWarningMessage(null);
            }
        }
    }, [isEditMode, selectedStatus, childTicketCountData]);

    React.useEffect(() => {
        if (requesterSearch.length < 3) {
            setRequesterOptions([]);
            return;
        }

        // Clear previous timeout
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Set new timeout
        debounceTimerRef.current = setTimeout(async () => {
            if (!token) return;

            setLoadingRequester(true);
            try {
                const response = await searchRequestors(token, requesterSearch);
                if (response.status && response.data?.[0]) {
                    // The API returns nested array structure: data: [[{requesters...}]]
                    const requestersData = response.data[0];
                    if (Array.isArray(requestersData) && requestersData.length > 0) {
                        const requesters = requestersData as RequesterType[];
                        setRequesterOptions(requesters);
                    }
                }
            } catch (error) {
                console.error('Error searching requesters:', error);
                toastError("Failed to search requesters. Please try again.");
            } finally {
                setLoadingRequester(false);
            }
        }, 300); // 300ms debounce

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [requesterSearch]);  // Handle form submission

    // Reset form when sheet closes
    React.useEffect(() => {
        if (!open) {
            resetForm();
        }
    }, [open]);

    // Auto-fetch assets when requester selected AFTER asset type
    React.useEffect(() => {
        if (!selectedRequester || !selectedAssetType) return;

        // Fetch only if we previously blocked API due to missing requester
        fetchAssetsForSelectedType();
    }, [selectedRequester]);

    const handleSubmit = async () => {
        if (!isEditFormValid) return;

        if (!token) {
            toastError("Authentication token not found. Please log in again.");
            return;
        }

        let attachments = null;
        if (files && files.length > 0) {
            try {
                const uploadRes = await uploadFileAttachment(token, files[0]);
                if (uploadRes.status && uploadRes.data && uploadRes.data[0]?.id) {
                    attachments = uploadRes.data[0].id;
                }
            } catch (err) {
                // Handle upload error (show toast, etc.)
                console.error('File upload failed', err);
                // Optionally abort ticket creation or continue without attachment
            }
        }

        setLoadingSubmit(true);
        try {
            // Convert tags array to comma-separated string
            const tagsString = tags.map(tag => tag.text).join(", ");
            // Location address logic
            let location_address = "";
            if (structuredLocation && structuredLocation.location_name) {
                location_address = structuredLocation;
            } else {
                location_address = "";
            }
            
            if (isEditMode && ticketId) {
                // Edit mode - update existing ticket
                const payload: any = {
                    subject: subject.trim(),
                    description: description.trim(),
                    priority: selectedPriority!.name,
                    tags: tagsString,
                };
                
                // Add optional fields if they exist
                if (selectedRequester) payload.requester_email = selectedRequester.email;
                if (selectedAgent) payload.assign_agent_email = selectedAgent.email;
                if (selectedTicketType) payload.ticket_type = selectedTicketType.name;
                if (selectedSkill) payload.skill = selectedSkill.id;
                if (location_address) payload.location_address = location_address;
                if (attachments) payload.attachments = attachments;
                if (selectedAssetIds && selectedAssetIds.length > 0) payload.part_required = selectedAssetIds;
                if (selectedAssetByType && selectedAssetByType.asset_id) payload.inv_asset_id = selectedAssetByType.asset_id;
                if (!isPaymentRequired && preferredDateTime) payload.preferred_time = preferredDateTime.toISOString();
                if (selectedServiceCatalog) payload.service_catalog_id = selectedServiceCatalog.id;
                if (selectedStatus) payload.ticket_status = selectedStatus;
                
                // Payment payload logic
                if (isPaymentRequired) {
                    payload.is_payment_required = true;
                    payload.payment_type = paymentType;
                    payload.payment_amount = Number(paymentAmount);
                    payload.remaining_amount = Number(remainingAmount);
                    payload.advanced_amount = paymentType === 'Partial' ? Number(advanceAmount) : 0;
                    payload.post_work_order_completion = paymentType === 'Full' ? postWorkOrderCompletion : false;
                }
                
                const response = await updateTicketDetails(token, ticketId, payload, undefined, 'PUT');
                if (response.status && response.data?.[0]) {
                    const ticket = response.data[0];
                    toastSuccess(`🎉 Ticket ${ticket.id} : ${ticket.name || subject} has been updated successfully!`);
                    // Call the callback to update parent data
                    if (onUpdateSuccess) {
                        onUpdateSuccess(ticket);
                    }
                    // Call the callback to update parent ticket state (for top card, etc.)
                    if (onTicketUpdate) {
                        onTicketUpdate(ticket);
                    }
                    resetForm();
                    onOpenChange(false);
                } else {
                    throw new Error('Failed to update ticket');
                }
            } else {
                // Create mode - existing logic
                const payload: any = {
                    subject: subject.trim(),
                    description: description.trim(),
                    requester_email: selectedRequester!.email,
                    priority: selectedPriority!.name,
                    assign_agent_email: selectedAgent!.email,
                    skill: selectedSkill?.id,
                    ticket_type: selectedTicketType?.name,
                    preferred_time: !isPaymentRequired && preferredDateTime
                        ? preferredDateTime.toISOString()
                        : undefined,
                    tags: tagsString,
                    service_catalog_id: selectedServiceCatalog?.id,
                    location_address,
                    attachments,
                    ...(selectedAssetByType && selectedAssetByType.asset_id ? { inv_asset_id: selectedAssetByType.asset_id } : {}),
                };
                // Only add part_required if any asset is selected
                if (selectedAssetIds && selectedAssetIds.length > 0) {
                    payload.part_required = selectedAssetIds;
                }
    
                // Payment payload logic
                if (isPaymentRequired) {
                    payload.is_payment_required = true;
                    payload.payment_type = paymentType;
                    payload.payment_amount = Number(paymentAmount);
                    payload.remaining_amount = Number(remainingAmount);
                    payload.advanced_amount = paymentType === 'Partial' ? Number(advanceAmount) : 0;
                    payload.post_work_order_completion = paymentType === 'Full' ? postWorkOrderCompletion : false;
                }
    
                const response = await createTicket(token, payload);
                // Enhanced toast notification with ticket id and name
                if (response.status && response.data?.[0]) {
                    const ticket = response.data[0];
                    toastSuccess(`🎉  Ticket ${ticket.id} : ${ticket.name || subject} has been created successfully !` // ⏱ 6 seconds 
                    );
                    // Call the callback to refresh ticket list
                    if (onCreateSuccess) {
                        onCreateSuccess();
                    }
                    // Reset form and close sheet
                    resetForm();
                    onOpenChange(false);
                } else {
                    throw new Error('Failed to create ticket');
                }
            }
        } catch (error) {
            console.error('Error submitting ticket:', error);
            toastError(isEditMode ? "Failed to update ticket. Please try again." : "Failed to create ticket. Please try again.");
        } finally {
            setLoadingSubmit(false);
        }
    };

    // Handle agent filtering by group
    const handleGroupChange = async (value?: string | null) => {
        // Find selected group
        const group = groupOptions.find((g) => g.value === value) || null;
        setSelectedGroup(group ? { group_id: group.value, name: group.label } : null);
        if (!token) return;
        // If no group selected → restore default agents
        if (!group) {
            setAgents(defaultAgents);
            // Check if selectedAgent is in defaultAgents
            if (!defaultAgents.some(a => a.email === (selectedAgent?.email))) {
                setSelectedAgent(null);
            }
            return;
        }
        setLoadingAgentsByGroup(true);
        try {
            const result = await getAgentsByGroup(token, group.value);

            if (result.status && result.data?.[0]) {
                const newAgents = result.data[0];
                setAgents(newAgents);
                // Check if selectedAgent is in newAgents
                if (!newAgents.some((a: { email: string }) => a.email === (selectedAgent?.email))) {
                    setSelectedAgent(null);
                }
            } else {
                setAgents([]);
                setSelectedAgent(null);
                toast.error("No agents available for this group.");
            }
        } catch (error) {
            console.error("Failed to fetch agents for group:", error);
            setAgents([]);
            setSelectedAgent(null);
            toast.error("Failed to fetch agents for this group.");
        } finally {
            setLoadingAgentsByGroup(false);
        }
    };


    // Reset form state
    const resetForm = () => {
        setSubject('');
        setDescription('');
        setSelectedRequester(null);
        setSelectedAgent(null);
        setSelectedPriority(null);
        setSelectedGroup(null);
        setSelectedSkill(null);
        setSelectedTicketType(null);
        setRequesterSearch('');
        setRequesterOptions([]);
        setPreferredDateTime(null);
        setTags([]);
        setSelectedServiceCatalog(null);
        setIsPaymentRequired(false);
        setLocation(null);
        setStructuredLocation(null);
        setAssets([]);
        setSelectedAssetIds([]);
        setSearchText("");
        setPage(1);
        setTotalPages(1);
        setFiles([]);
        setSelectedAssetType(null);
        setAssetsByType([]);
        setSelectedAssetByType(null);
        setAssetAccordionOpen(false);
        hasInitializedAssets.current = false;
    };

    // Convert data to ComboBox options with null checks
    const priorityOptions: ComboBoxOption[] = priorities
        .filter(p => p?.name) // Filter out items without name
        .map(p => ({
            value: p.name,
            label: p.name,
        }));

    const agentOptions: ComboBoxOption[] = agents
        .filter(a => a?.email && a?.full_name) // Filter out items without email or full_name
        .map(a => ({
            value: a.email,
            label: a.full_name,
            email: a.email,
        }));

    // Group dropdown options
    const groupOptions: ComboBoxOption[] = ticketDropdownData?.group_data
        ? ticketDropdownData.group_data.map((g: any) => ({
            value: g.group_id,
            label: g.name,
            group_id: g.group_id,
        }))
        : [];

    const requesterOptionsList: ComboBoxOption[] = requesterOptions
        .filter(r => r?.email && r?.full_name) // Filter out items without email or full_name
        .map(r => ({
            value: r.email,
            label: r.full_name,
            email: r.email,
            id: r.id,
        }));

    // Skills dropdown options
    const skillOptions: ComboBoxOption[] = ticketDropdownData?.skill_data
        ? ticketDropdownData.skill_data
            .filter((s: any) => s?.id && s?.name)
            .map((s: any) => ({
                value: String(s.id),
                label: s.name,
                description: s.description,
            }))
        : [];

    // Ticket Type dropdown options
    const ticketTypeOptions: ComboBoxOption[] = ticketDropdownData?.ticket_type_data
        ? ticketDropdownData.ticket_type_data
            .filter((t: any) => t?.id && t?.name)
            .map((t: any) => ({
                value: String(t.id),
                label: t.name,
                description: t.description,
            }))
        : [];

    const serviceCatalogOptions: ComboBoxOption[] = serviceCatalog
        .filter(item => item?.id && item?.name) // Filter out invalid items
        .map(item => ({
            value: String(item.id),
            label: `${item.name} (₹${item.total_cost})`,
            id: item.id,
        }));

    // Determine if Payment Accordion should be shown
    let showPaymentAccordion = false;
    if (typeof window !== "undefined") {
        try {
            const paymentFlowConfig = window.document.cookie.match(/(?:^|; )payment_flow_config=([^;]*)/);
            const paymentOn = window.document.cookie.match(/(?:^|; )payment_on=([^;]*)/);
            const paymentOnValue = paymentOn && decodeURIComponent(paymentOn[1]).replace(/^"|"$/g, '');
            showPaymentAccordion = !!(paymentFlowConfig && paymentFlowConfig[1]) && paymentOnValue === 'Ticket';
        } catch { }
    }

    // --- Location logic helpers ---
    function formatLocationAddress(locationData: any): string {
        if (!locationData) return '';
        const parts = [
            locationData.location_name,
            locationData.street1,
            locationData.city,
            locationData.pincode,
            locationData.state,
            locationData.country
        ].filter(part => part && part.trim());
        return parts.join(', ');
    }
    
    async function handleRequesterLocation(
        requester: any,
        setLocation: (location: any) => void,
        setStructuredLocation: (location: any) => void
    ) {
        if (requester && requester.location_name && requester.complete_address) {
            const geo = await geocodeAddress(requester.complete_address);
            if (geo) {
                setLocation({ lat: geo.lat, lng: geo.lng, address: requester.complete_address });
                setStructuredLocation({ ...geo.structured, location_name: requester.location_name });
            } else {
                setLocation(null);
                setStructuredLocation(null);
            }
        } else {
            setLocation(null);
            setStructuredLocation(null);
        }
    }

    function handleLocationPickerChange(
        val: any,
        setLocation: (location: any) => void,
        setStructuredLocation: (location: any) => void
    ) {
        setLocation(val);
        if (val && val.address) {
            geocodeAddress(val.address).then((geo) => {
                if (geo) setStructuredLocation(geo.structured);
                else setStructuredLocation(null);
            });
        } else {
            setStructuredLocation(null);
        }
    }

    function normalizeAssets(rawAssets: any[]): Asset[] {
        return rawAssets.map((a: any) => ({
            id: a.id,
            asset_code: a.asset_code,
            name: a.name,
            asset_status: a.asset_status,
            serial_no: a.serial_no,
            root_asset_type_name: a.root_asset_type_name || "",
            product_name: a.product_name || "",
            asset_location: a.asset_location || "hola",
        }));
    }

    // Asset search handler
    const handleAssetSearch = async (search?: string | null) => {
        const safeSearch = safeString(search ?? searchText);
        setLoadingAssets(true);
        try {
            const assetRes = await getAssetDropdown(token, { search_text: safeSearch, page: 1 });
            if (assetRes.status && assetRes.data?.[0]?.results) {
                setAssets(normalizeAssets(assetRes.data[0].results));
                setPage(1);
                setTotalPages(assetRes.data[0]?.total_pages || 1);
            } else {
                setAssets([]);
                setPage(1);
                setTotalPages(1);
            }
            setSearchText(safeSearch);
        } catch (err) {
            setAssets([]);
            setPage(1);
            setTotalPages(1);
            toast.error("Failed to search assets.");
        } finally {
            setLoadingAssets(false);
        }
    };

    // Asset pagination handler
    const handleAssetPageChange = async (newPage: number) => {
        if (newPage < 1 || newPage > totalPages) return;
        const safeSearch = safeString(searchText);
        setLoadingAssets(true);
        try {
            const assetRes = await getAssetDropdown(token, { search_text: safeSearch, page: newPage });
            if (assetRes.status && assetRes.data?.[0]?.results) {
                setAssets(normalizeAssets(assetRes.data[0].results));
                setPage(newPage);
                setTotalPages(assetRes.data[0]?.total_pages || 1);
            } else {
                setAssets([]);
                setPage(newPage);
                setTotalPages(1);
            }
        } catch (err) {
            setAssets([]);
            setPage(newPage);
            setTotalPages(1);
            toast.error("Failed to fetch assets page.");
        } finally {
            setLoadingAssets(false);
        }
    };

    const fetchAssetsForSelectedType = async () => {
        if (!selectedAssetType || !selectedRequester) return;

        setLoadingAssetsByType(true);
        setAssetsByType([]);
        setSelectedAssetByType(null);

        try {
            const res = await getAssetsByTypeAndRequester(
                token,
                selectedAssetType.root_asset_type_name,
                selectedRequester.id
            );

            if (res.status && Array.isArray(res.data) && res.data.length > 0) {
                setAssetsByType(res.data);
            } else {
                setAssetsByType([]); // ensures select does NOT show
                if (res.error?.msg) toast.error(res.error.msg);
            }
        } catch (err) {
            toast.error("Failed to fetch assets for this type/requester.");
            setAssetsByType([]);
        } finally {
            setLoadingAssetsByType(false);
        }
    };


    const handleAssetTypeChange = async (value: string) => {
        const type = assetTypes.find((t: any) => String(t.id) === value);
        setSelectedAssetType(type || null);

        setAssetsByType([]);
        setSelectedAssetByType(null);

        if (!selectedRequester) {
            toast.warning(
                `Select a requestor to fetch assets of the Asset Type "${type?.root_asset_type_name || ''}"`
            );
            return;
        }

        fetchAssetsForSelectedType();
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-40 bg-black/80"
                        aria-hidden="true"
                        onClick={() => onOpenChange(false)}
                    />

                    {/* Sheet container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="
                            fixed left-1/2 top-1/2 z-50
                            w-full max-w-[98vw] sm:max-w-3xl lg:max-w-5xl xl:max-w-7xl
                            min-h-[90vh] max-h-[98vh] sm:min-h-[90vh] sm:max-h-[90vh] md:min-h-[87vh] md:max-h-[90vh]
                            bg-background rounded-lg shadow-xl
                            flex flex-col overflow-hidden
                            transform -translate-x-1/2 -translate-y-1/2
                        "
                    >
                        {/* Header */}
                        <header
                            data-slot="card"
                            className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8 bg-primary/10">
                                    <AvatarFallback className="bg-transparent">
                                        <Ticket className="h-5 w-5 text-primary rotate-135" />
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-base sm:text-lg font-semibold">
                                    {isEditMode ? 'Edit Ticket' : 'Create New Ticket'}
                                </span>
                            </div>

                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Close"
                                onClick={() => onOpenChange(false)}
                                className="shrink-0"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </header>

                        {/* Main content (form) - 2 column grid */}
                        <section className="flex-1 overflow-y-auto px-4 py-2 sm:px-3">
                            <div className="grid grid-cols-1 md:grid-cols-[1fr_minmax(0,24px)_1fr] gap-0 md:gap-0 h-full">
                                {/* Left Column: Form Fields */}
                                <div className="space-y-6 md:pr-8">
                                    {/* Subject Field */}
                                    <div className="space-y-2">
                                        <Label htmlFor="subject" className="text-sm font-medium">
                                            Subject <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="subject"
                                            placeholder="Enter ticket subject"
                                            value={subject}
                                            onChange={(e) => setSubject(e.target.value)}
                                            className="w-full"
                                        />
                                    </div>

                                    {/* Description Field */}
                                    <div className="space-y-2">
                                        <Label htmlFor="description" className="text-sm font-medium">
                                            Description <span className="text-red-500">*</span>
                                        </Label>
                                        <Textarea
                                            id="description"
                                            placeholder="Describe the issue or request"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="w-full min-h-[100px]"
                                        />
                                    </div>

                                    {/* Requester, Dispatcher, Priority */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                                        {/* Priority */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Priority <span className="text-red-500">*</span>
                                            </Label>
                                            <ComboBox
                                                options={priorityOptions}
                                                value={selectedPriority?.name || null}
                                                onChange={(value) => {
                                                    const priority = priorities.find(p => p.name === value);
                                                    setSelectedPriority(priority || null);
                                                }}
                                                placeholder="Select priority level"
                                            />
                                        </div>

                                        {/* Requester */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Requester <span className="text-red-500">*</span>
                                            </Label>
                                            <ComboBox
                                                options={requesterOptionsList}
                                                value={selectedRequester?.email || null}
                                                onChange={async (value) => {
                                                    if (isEditMode) return; // Disable in edit mode
                                                    const requester = requesterOptions.find((r) => r.email === value);
                                                    setSelectedRequester(requester || null);
                                                    await handleRequesterLocation(requester, setLocation, setStructuredLocation);
                                                }}
                                                placeholder="Search requester"
                                                search={requesterSearch}
                                                onSearchChange={(value) => {
                                                    if (isEditMode) return; // Disable in edit mode
                                                    setRequesterSearch(value);
                                                }}
                                                error={loadingRequester ? "Searching..." : undefined}
                                                disabled={isEditMode} // Disable in edit mode
                                            />
                                        </div>

                                        {/* Dispatcher */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Dispatcher <span className="text-red-500">*</span>
                                            </Label>
                                            <ComboBox
                                                options={agentOptions}
                                                value={selectedAgent?.email || null}
                                                onChange={(value) => {
                                                    const agent = agents.find((a) => a.email === value);
                                                    setSelectedAgent(agent || null);
                                                }}
                                                placeholder="Select a dispatcher"
                                            />
                                        </div>
                                    </div>

                                    {/* Type, Skill, Group Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                                        {/* Ticket Type */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Type</Label>
                                            <ComboBox
                                                options={ticketTypeOptions}
                                                value={selectedTicketType?.id ? String(selectedTicketType.id) : null}
                                                onChange={value => {
                                                    const type = ticketDropdownData?.ticket_type_data?.find(
                                                        (t: any) => String(t.id) === value
                                                    );
                                                    setSelectedTicketType(type || null);
                                                }}
                                                placeholder="Select ticket type"
                                            />
                                        </div>

                                        {/* Skill */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Skill</Label>
                                            <ComboBox
                                                options={skillOptions}
                                                value={selectedSkill?.id ? String(selectedSkill.id) : null}
                                                onChange={value => {
                                                    const skill = ticketDropdownData?.skill_data?.find(
                                                        (s: any) => String(s.id) === value
                                                    );
                                                    setSelectedSkill(skill || null);
                                                }}
                                                placeholder="Select skill"
                                            />
                                        </div>

                                        {/* Group */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Group</Label>
                                            <ComboBox
                                                options={groupOptions}
                                                value={selectedGroup?.group_id || null}
                                                onChange={handleGroupChange}
                                                placeholder="Select group"
                                                error={loadingAgentsByGroup ? "Loading agents..." : undefined}
                                            />
                                        </div>

                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Preferred Date & Time Picker (create mode) or Status ComboBox (edit mode) */}
                                        {isEditMode ? (
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">Status <span className="text-red-500">*</span></Label>
                                                {loadingStatusData ? (
                                                    <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                                        <SpinnerCustom />
                                                    </div>
                                                ) : (
                                                    <>
                                                        <ComboBox
                                                            options={statusList.map((status) => ({
                                                                value: status.name,
                                                                label: status.name,
                                                            }))}
                                                            value={selectedStatus}
                                                            onChange={(value) => setSelectedStatus(value)}
                                                            placeholder="Select a status"
                                                        />
                                                        {warningMessage && (
                                                            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                                                                <p className="text-xs text-yellow-800">{warningMessage}</p>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <div className={cn("space-y-2", isPaymentRequired && "opacity-50")}>
                                                <Label className="text-sm font-medium">Preferred Date & Time</Label>

                                                <div className={cn(isPaymentRequired && "pointer-events-none")}>
                                                    <Calendar24
                                                        value={preferredDateTime ?? undefined}
                                                        constraints={{
                                                            minOffsetMinutes: 60, //atleast 1hr fromnow
                                                            minuteStep: 15,       //  nearest 15-min slot
                                                        }}
                                                        onChange={(date) => {
                                                            if (isEditMode) return;
                                                            if (isPaymentRequired) return;
                                                            setPreferredDateTime(date ?? null);
                                                        }}
                                                        disabled={isEditMode}
                                                    />

                                                </div>
                                            </div>
                                        )}


                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Service Catalog</Label>
                                            <ComboBox
                                                options={serviceCatalogOptions}
                                                value={selectedServiceCatalog ? String(selectedServiceCatalog.id) : null}
                                                onChange={value => {
                                                    const catalog = serviceCatalog.find(item => String(item.id) === value);
                                                    setSelectedServiceCatalog(catalog || null);
                                                }}
                                                placeholder="Select a service catalog"
                                            />
                                        </div>
                                    </div>

                                    {/* Tags Row With Vertical Split (1.5 | 1.5) using 6-column grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 items-start">

                                        {/* LEFT SIDE — Tag Input (span 3 of 6) */}
                                        <div className="space-y-2 sm:col-span-6">
                                            <Label className="text-sm font-medium">Tags</Label>
                                            <TagInput
                                                tags={tags}
                                                setTags={(newTags) => setTags(newTags)}
                                                placeholder="Enter tags"
                                                className="w-full"
                                            />
                                        </div>
                                    </div>
                                    <Separator className="my-1" />
                                    {/* Conditionally render Payment Accordion */}
                                    {/* {typeof window !== "undefined" && showPaymentAccordion && (
                                        <Accordion
                                            type="single"
                                            collapsible
                                            className="w-full group
                                            [&[data-state=closed]_input]:pointer-events-none
                                            [&[data-state=closed]_select]:pointer-events-none
                                            [&[data-state=closed]_button]:pointer-events-none
                                            [&[data-state=closed]_input]:opacity-50"
                                            value={isPaymentRequired ? "payment-required" : ""}
                                            onValueChange={(v) => {
                                                const enabled = v === "payment-required";
                                                setIsPaymentRequired(enabled);
                                                if (enabled) {
                                                    setPreferredDateTime(null);
                                                }
                                            }}

                                        >
                                            <AccordionItem value="payment-required">
                                                <AccordionTrigger className="text-base font-semibold">Payment Required?</AccordionTrigger>
                                                <AccordionContent>
                                                    <div className="space-y-6">
                                                        <div className="p-3 rounded-md bg-muted/40 border border-muted flex items-center justify-center gap-6">
                                                            <Label className="text-md font-medium">Full Payment</Label>
                                                            <Switch
                                                                checked={paymentType === "Partial"}
                                                                onCheckedChange={(checked) => setPaymentType(checked ? "Partial" : "Full")}
                                                                id="payment-type-switch"

                                                            />
                                                            <Label
                                                                htmlFor="payment-type-switch"
                                                                className="text-md font-medium"
                                                            >
                                                                Partial Payment
                                                            </Label>
                                                        </div>
                                                        {selectedServiceCatalog && (
                                                            <div className="text-sm font-medium text-primary">
                                                                Grand Total : ₹{selectedServiceCatalog.total_cost}
                                                            </div>
                                                        )}
                                                        {paymentType === "Partial" ? (
                                                            <>

                                                                <div className="space-y-2">
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                                        <div className="flex flex-col">
                                                                            <Label className="text-xs mb-1">Advance Amount</Label>
                                                                            <Input
                                                                                type="number"
                                                                                min={0}
                                                                                max={selectedServiceCatalog?.total_cost ?? undefined}
                                                                                value={advanceAmount}
                                                                                onChange={(e) => setAdvanceAmount(e.target.value)}
                                                                                placeholder="Enter advance amount"

                                                                            />
                                                                        </div>
                                                                        <div className="flex flex-col">
                                                                            <Label className="text-xs mb-1">Remaining Amount</Label>
                                                                            <Input
                                                                                type="number"
                                                                                min={0}
                                                                                value={remainingAmount}
                                                                                onChange={(e) =>
                                                                                    !selectedServiceCatalog
                                                                                        ? setRemainingAmount(e.target.value)
                                                                                        : undefined
                                                                                }
                                                                                placeholder="Enter remaining amount"
                                                                                disabled={!!selectedServiceCatalog || !isPaymentRequired}
                                                                                readOnly={!!selectedServiceCatalog}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="space-y-2">
                                                                    <div className="flex flex-col gap-3">
                                                                        <div className="flex flex-col">
                                                                            <Label className="text-xs mb-1">Payment Amount</Label>
                                                                            <Input
                                                                                type="number"
                                                                                min={0}
                                                                                value={paymentAmount}
                                                                                onChange={(e) =>
                                                                                    !selectedServiceCatalog
                                                                                        ? setPaymentAmount(e.target.value)
                                                                                        : undefined
                                                                                }
                                                                                placeholder="Enter payment amount"

                                                                                readOnly={!!selectedServiceCatalog}
                                                                            />
                                                                        </div>
                                                                        <label className="flex items-center gap-2 text-xs">
                                                                            <Checkbox
                                                                                checked={postWorkOrderCompletion}
                                                                                onCheckedChange={(val) => setPostWorkOrderCompletion(!!val)}

                                                                            />
                                                                            Post work order completion
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    )} */}
                                    
                                    {/* Asset Label and Accordion */}
                                    <div>
                                        {/* ASSET SECTION (Main Accordion) */}
                                        <Accordion type="single" collapsible className="w-full">
                                            <AccordionItem value="asset-section">
                                                {/* Asset Main Label — matching Payment Required label styling */}
                                                <AccordionTrigger className="text-base font-semibold">
                                                    Attach Asset?
                                                </AccordionTrigger>

                                                <AccordionContent>
                                                    {/* Disable if payment required */}
                                                    <div
                                                        className={cn(
                                                            "space-y-1 mt-2",
                                                            isPaymentRequired && "opacity-50 pointer-events-none"
                                                        )}
                                                    >
                                                        {/* ASSOCIATE ASSET ACCORDION */}
                                                        <Accordion 
                                                            type="single" 
                                                            collapsible 
                                                            className="w-full"
                                                            value={assetAccordionOpen ? "associate-asset" : ""}
                                                            onValueChange={(value) => setAssetAccordionOpen(value === "associate-asset")}
                                                        >
                                                            <AccordionItem value="associate-asset">
                                                                <AccordionTrigger className="text-sm font-medium">
                                                                    Associate Asset
                                                                </AccordionTrigger>

                                                                <AccordionContent>
                                                                    <AssetTable
                                                                        data={assets}
                                                                        selectedAssetIds={selectedAssetIds}
                                                                        setSelectedAssetIds={setSelectedAssetIds}
                                                                        loading={loadingAssets}
                                                                        searchText={searchText}
                                                                        setSearchText={setSearchText}
                                                                        onSearch={handleAssetSearch}
                                                                        page={page}
                                                                        totalPages={totalPages}
                                                                        onPageChange={handleAssetPageChange}
                                                                    />
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        </Accordion>

                                                        {/* ASSET TYPE ACCORDION */}
                                                        <Accordion type="single" collapsible className="w-full">
                                                            <AccordionItem value="asset-type">
                                                                <AccordionTrigger className="text-sm font-medium">
                                                                    Asset Type
                                                                </AccordionTrigger>

                                                                <AccordionContent>
                                                                    <div className="space-y-2">

                                                                        {/* Asset Type Select */}
                                                                        <Select
                                                                            value={selectedAssetType?.id ? String(selectedAssetType.id) : ""}
                                                                            onValueChange={handleAssetTypeChange}
                                                                            disabled={loadingAssetTypes}
                                                                        >
                                                                            <SelectTrigger className="w-full" aria-label="Select asset type">
                                                                                <SelectValue placeholder={loadingAssetTypes ? "Loading..." : "Select asset type"} />
                                                                            </SelectTrigger>

                                                                            <SelectContent>
                                                                                {assetTypes.length === 0 && !loadingAssetTypes ? (
                                                                                    <div className="px-3 py-2 text-muted-foreground text-sm">
                                                                                        No asset types found
                                                                                    </div>
                                                                                ) : (
                                                                                    assetTypes.map((type: any) => (
                                                                                        <SelectItem key={type.id} value={String(type.id)}>
                                                                                            {type.root_asset_type_name}
                                                                                        </SelectItem>
                                                                                    ))
                                                                                )}
                                                                            </SelectContent>
                                                                        </Select>

                                                                        {/* Show Assets List by Type */}
                                                                        {selectedAssetType && assetsByType.length > 0 && (
                                                                            <div className="mt-4 space-y-2">
                                                                                <Label className="text-sm font-medium">Assets under this Type</Label>

                                                                                <Select
                                                                                    value={
                                                                                        selectedAssetByType?.asset_id
                                                                                            ? String(selectedAssetByType.asset_id)
                                                                                            : ""
                                                                                    }
                                                                                    onValueChange={(value) => {
                                                                                        const selected = assetsByType.find(
                                                                                            (a) => String(a.asset_id) === value
                                                                                        );
                                                                                        setSelectedAssetByType(selected || null);
                                                                                    }}
                                                                                    disabled={loadingAssetsByType}
                                                                                >
                                                                                    <SelectTrigger className="w-full">
                                                                                        <SelectValue
                                                                                            placeholder={
                                                                                                loadingAssetsByType
                                                                                                    ? "Loading assets..."
                                                                                                    : "Select asset"
                                                                                            }
                                                                                        />
                                                                                    </SelectTrigger>

                                                                                    <SelectContent>
                                                                                        {assetsByType.map((asset) => (
                                                                                            <SelectItem
                                                                                                key={asset.asset_id}
                                                                                                value={String(asset.asset_id)}
                                                                                            >
                                                                                                {asset.name} — {asset.asset_code} (#{asset.serial_no})
                                                                                            </SelectItem>
                                                                                        ))}
                                                                                    </SelectContent>
                                                                                </Select>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        </Accordion>
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>

                                    </div>
                                </div>
                                {/* Vertical Separator */}
                                <div className="hidden md:flex items-stretch justify-center">
                                    <Separator orientation="vertical" className="h-full mx-auto" />
                                </div>
                                {/* Right Column*/}
                                <div className="space-y-6 md:pl-1">
                                    <div>
                                        <Label className="text-sm font-medium mb-2 block">Attachment</Label>
                                        <div className="flex flex-col justify-center items-center space-y-2">
                                            <FileUpload files={files} setFiles={setFiles} disabled={isEditMode} />
                                        </div>
                                    </div>
                                    {/* Location Details */}
                                    <div className="space-y-0">
                                        {/* Location Picker */}
                                        <LocationPicker
                                            value={location}
                                            onChange={(val) => {
                                                handleLocationPickerChange(val, setLocation, setStructuredLocation);
                                                // Reset asset accordion state when location changes (unless in edit mode with existing assets)
                                                if (!isEditMode || !ticketData?.associated_assets?.length) {
                                                    setAssetAccordionOpen(false);
                                                }
                                            }}
                                            label="Select Location"
                                            required={isEditMode}
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Sticky Footer */}
                        <footer data-slot="card" className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3 border-t from-primary/5 bg-gradient-to-b sticky bottom-0">
                            <Button
                                variant="outline"
                                className="flex-1 sm:flex-initial rounded-lg"
                                onClick={() => onOpenChange(false)}
                                disabled={loadingSubmit}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="default"
                                className="flex-1 sm:flex-initial rounded-lg"
                                onClick={handleSubmit}
                                disabled={!isEditFormValid || loadingSubmit}
                            >
                                {loadingSubmit ? (
                                    <span className="flex items-center justify-center h-6 gap-2">
                                        <SpinnerCustom className="text-secondary size-5" />
                                        {isEditMode ? 'Updating...' : 'Creating...'}
                                    </span>
                                ) : (
                                    isEditMode ? "Update Ticket" : "Create Ticket"
                                )}
                            </Button>
                        </footer>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}