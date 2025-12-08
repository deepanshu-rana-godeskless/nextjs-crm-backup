"use client";
import * as React from "react";
import { Sheet } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { authUtils } from "@/lib/auth-utils";
import {
    getTicketPriorities,
    getAgentGroups,
    getTicketDropdownV2,
    searchRequestors,
    createTicket,
    getAgentsByGroup,
    getServiceCatalog,
} from "../../services";
import type {
    TicketPriority,
    AgentType,
    RequesterType,
    PriorityType
} from "../../types/ticket";
import Image from "next/image";
import { Calendar24 } from "@/components/ui/calendar";
import { TagInput, Tag } from "@/components/ui/tag-input";
import { set } from "date-fns";

interface CreateTicketSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateTicketSheet({ open, onOpenChange }: CreateTicketSheetProps) {

    // Form state
    const [subject, setSubject] = React.useState('');
    const [description, setDescription] = React.useState('');
    const [selectedRequester, setSelectedRequester] = React.useState<RequesterType | null>(null);
    const [selectedAgent, setSelectedAgent] = React.useState<AgentType | null>(null);
    const [selectedPriority, setSelectedPriority] = React.useState<PriorityType | null>(null);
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

    // Tags state
    const [tags, setTags] = React.useState<Tag[]>([]);

    // Service Catalog state
    const [serviceCatalog, setServiceCatalog] = React.useState<any[]>([]);
    const [selectedServiceCatalog, setSelectedServiceCatalog] = React.useState<any>(null);

    // Debounce timer ref for requester search
    const debounceTimerRef = React.useRef<NodeJS.Timeout | null>(null);

    // Check if form is valid (all required fields filled)
    const isFormValid = subject.trim() && description.trim() && selectedRequester && selectedAgent && selectedPriority;

    // Fetch priorities and agents on mount
    React.useEffect(() => {
        const token = authUtils.getToken();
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
            } catch (error) {
                console.error('Error fetching data:', error);
                toast.error("Failed to load ticket data. Please try again.");
            }
        };

        fetchData();
    }, [open]);  // Handle requester search with debounce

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
            const token = authUtils.getToken();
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
                toast.error("Failed to search requesters. Please try again.");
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

    const handleSubmit = async () => {
        if (!isFormValid) return;

        const token = authUtils.getToken();
        if (!token) {
            toast.error("Authentication token not found. Please log in again.");
            return;
        }

        setLoadingSubmit(true);
        try {
            // Convert tags array to comma-separated string
            const tagsString = tags.map(tag => tag.text).join(", ");
            const payload = {
                subject: subject.trim(),
                description: description.trim(),
                requester_email: selectedRequester!.email,
                priority: selectedPriority!.name,
                assign_agent_email: selectedAgent!.email,
                skill: selectedSkill?.id,
                ticket_type: selectedTicketType?.id,
                preferred_time: preferredDateTime ? preferredDateTime.toISOString() : undefined,
                tags: tagsString,
                service_catalog_id: selectedServiceCatalog?.id,
            };

            const response = await createTicket(token, payload);
            // Enhanced toast notification with ticket id and name
            if (response.status && response.data?.[0]) {
                const ticket = response.data[0];
                toast.success(`🎉  Ticket ${ticket.id} : ${ticket.name || subject} has been created successfully !`,
                    {
                        duration: 6000, // ⏱ 6 seconds
                    }
                );

                // Reset form and close sheet
                resetForm();
                onOpenChange(false);
            } else {
                throw new Error('Failed to create ticket');
            }
        } catch (error) {
            console.error('Error creating ticket:', error);
            toast.error("Failed to create ticket. Please try again.");
        } finally {
            setLoadingSubmit(false);
        }
    };

    // Handle agent filtering by group
    const handleGroupChange = async (value: string | null) => {
        // Find selected group
        const group = groupOptions.find((g) => g.value === value) || null;
        setSelectedGroup(group ? { group_id: group.value, name: group.label } : null);
        const token = authUtils.getToken();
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
                if (!newAgents.some(a => a.email === (selectedAgent?.email))) {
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
    };

    // Reset form when sheet closes
    React.useEffect(() => {
        if (!open) {
            resetForm();
        }
    }, [open]);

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
                        <header className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8 bg-primary/10">
                                    <AvatarFallback className="bg-transparent">
                                        <Ticket className="h-5 w-5 text-primary" />
                                    </AvatarFallback>
                                </Avatar>
                                <span className="text-base sm:text-lg font-semibold">
                                    Create New Ticket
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
                        <section className="flex-1 overflow-y-auto px-4 py-2 sm:px-6">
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

                                    {/* Requester and Dispatcher */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Requester <span className="text-red-500">*</span>
                                            </Label>
                                            <ComboBox
                                                options={requesterOptionsList}
                                                value={selectedRequester?.email || null}
                                                onChange={(value) => {
                                                    const requester = requesterOptions.find((r) => r.email === value);
                                                    setSelectedRequester(requester || null);
                                                }}
                                                placeholder="Search requester"
                                                search={requesterSearch}
                                                onSearchChange={setRequesterSearch}
                                                error={loadingRequester ? "Searching..." : undefined}
                                            />
                                        </div>

                                        {/* Assigned Agent ComboBox */}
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

                                    {/* Priority and Group Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                                        {/* Groups ComboBox */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Group
                                            </Label>
                                            <ComboBox
                                                options={groupOptions}
                                                value={selectedGroup?.group_id || null}
                                                onChange={handleGroupChange}
                                                placeholder="Select group"
                                                error={loadingAgentsByGroup ? "Loading agents..." : undefined}
                                            />
                                        </div>
                                    </div>

                                    {/* Skills and Ticket Type Row */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Ticket Type ComboBox */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Type
                                            </Label>
                                            <ComboBox
                                                options={ticketTypeOptions}
                                                value={selectedTicketType?.id ? String(selectedTicketType.id) : null}
                                                onChange={value => {
                                                    const type = ticketDropdownData?.ticket_type_data?.find((t: any) => String(t.id) === value);
                                                    setSelectedTicketType(type || null);
                                                }}
                                                placeholder="Select ticket type"
                                            />
                                        </div>
                                        {/* Skills ComboBox */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">
                                                Skill
                                            </Label>
                                            <ComboBox
                                                options={skillOptions}
                                                value={selectedSkill?.id ? String(selectedSkill.id) : null}
                                                onChange={value => {
                                                    const skill = ticketDropdownData?.skill_data?.find((s: any) => String(s.id) === value);
                                                    setSelectedSkill(skill || null);
                                                }}
                                                placeholder="Select skill"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Preferred Date & Time Picker */}
                                        <div className="space-y-2 sm:col-span-2">
                                            <Label className="text-sm font-medium">
                                                Preferred Date & Time
                                            </Label>
                                            <Calendar24
                                                value={preferredDateTime ?? undefined}
                                                onChange={setPreferredDateTime}
                                            />
                                        </div>
                                    </div>

                                    {/* Tags Input */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium">
                                            Tags
                                        </Label>
                                        <TagInput
                                            tags={tags}
                                            setTags={newTags => setTags(newTags)}
                                            placeholder="Enter tags"
                                        />
                                    </div>
                                </div>
                                {/* Vertical Separator */}
                                <div className="hidden md:flex items-stretch justify-center">
                                    <Separator orientation="vertical" className="h-full mx-auto" />
                                </div>
                                {/* Right Column: Service Catalog ComboBox */}
                                <div className="space-y-6 md:pl-8">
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
                            </div>
                        </section>

                        {/* Sticky Footer */}
                        <footer className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t bg-background sticky bottom-0">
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
                                disabled={!isFormValid || loadingSubmit}
                            >
                                {loadingSubmit ? "Creating..." : "Create"}
                            </Button>
                        </footer>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}