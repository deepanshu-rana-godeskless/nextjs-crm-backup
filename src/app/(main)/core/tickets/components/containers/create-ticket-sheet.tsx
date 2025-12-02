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
import { toast } from "sonner";
import { authUtils } from "@/lib/auth-utils";
import {
    getTicketPriorities,
    getAgentGroups,
    searchRequestors,
    createTicket
} from "../../services";
import type {
    TicketPriority,
    AgentType,
    RequesterType,
    PriorityType
} from "../../types/ticket";

interface CreateTicketSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function CreateTicketSheet({ open, onOpenChange }: CreateTicketSheetProps) {

    // Form state
    const [subject, setSubject] = React.useState('');
    const SUBJECT_MAX_LENGTH = 100;
    const DESCRIPTION_MAX_LENGTH = 1000;
    const [description, setDescription] = React.useState('');
    const [selectedRequester, setSelectedRequester] = React.useState<RequesterType | null>(null);
    const [selectedAgent, setSelectedAgent] = React.useState<AgentType | null>(null);
    const [selectedPriority, setSelectedPriority] = React.useState<PriorityType | null>(null);

    // Options for ComboBoxes
    const [priorities, setPriorities] = React.useState<PriorityType[]>([]);
    const [agents, setAgents] = React.useState<AgentType[]>([]);
    const [requesterOptions, setRequesterOptions] = React.useState<RequesterType[]>([]);

    // Loading states
    const [loadingRequester, setLoadingRequester] = React.useState(false);
    const [loadingSubmit, setLoadingSubmit] = React.useState(false);

    // Search state for requester
    const [requesterSearch, setRequesterSearch] = React.useState('');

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

                // Fetch agents
                const agentsResponse = await getAgentGroups(token);
                if (agentsResponse.status && agentsResponse.data?.[0]) {
                    const agentList = agentsResponse.data[0] as AgentType[];
                    setAgents(agentList);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                toast.error("Failed to load form data. Please try again.");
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
            const payload = {
                subject: subject.trim(),
                description: description.trim(),
                requester_email: selectedRequester!.email,
                priority: selectedPriority!.name,
                assign_agent_email: selectedAgent!.email,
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

    // Reset form state
    const resetForm = () => {
        setSubject('');
        setDescription('');
        setSelectedRequester(null);
        setSelectedAgent(null);
        setSelectedPriority(null);
        setRequesterSearch('');
        setRequesterOptions([]);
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

    const requesterOptionsList: ComboBoxOption[] = requesterOptions
        .filter(r => r?.email && r?.full_name) // Filter out items without email or full_name
        .map(r => ({
            value: r.email,
            label: r.full_name,
            email: r.email,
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
                        initial={{ x: "100%", opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: "100%", opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className="
              fixed top-4 bottom-4 right-4 z-50
              w-full max-w-[95vw] sm:max-w-md lg:max-w-md
              bg-background rounded-lg shadow-xl
              flex flex-col overflow-hidden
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

                        {/* Main content (form) */}
                        <section className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 space-y-6">
                            {/* Subject Field */}
                            <div className="space-y-2">
                                <Label htmlFor="subject" className="text-sm font-medium">
                                    Subject <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="subject"
                                    placeholder="Enter ticket subject"
                                    value={subject}
                                    maxLength={SUBJECT_MAX_LENGTH + 1}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (value.length <= SUBJECT_MAX_LENGTH) {
                                            setSubject(value);
                                            return;
                                        }
                                        toast.error(`Ticket subject cannot exceed ${SUBJECT_MAX_LENGTH} characters.`);
                                    }}
                                    className="w-full"
                                />
                                <div className="text-xs text-muted-foreground text-right">
                                    {subject.length}/{SUBJECT_MAX_LENGTH} characters
                                </div>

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
                                    maxLength={DESCRIPTION_MAX_LENGTH + 1}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if(value.length <= DESCRIPTION_MAX_LENGTH) {
                                            setDescription(value);
                                            return;
                                        }
                                        toast.error(`Ticket description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters.`);
                                    }}

                                    className="w-full min-h-[100px]"
                                />
                                <div className="text-xs text-muted-foreground text-right">
                                    {description.length}/{DESCRIPTION_MAX_LENGTH} characters
                                </div>

                            </div>

                            {/* Requester and Agent Row */}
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
                                        placeholder={
                                            <span className="flex items-center gap-2 text-muted-foreground">
                                                <Search className="w-4 h-4" aria-hidden="true" />
                                                Search Priority 
                                            </span>
                                        }
                                    />
                                </div>
                                {/* Assigned Agent ComboBox */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">
                                        Assigned Dispatcher <span className="text-red-500">*</span>
                                    </Label>
                                    <ComboBox
                                        options={agentOptions}
                                        value={selectedAgent?.email || null}
                                        onChange={(value) => {
                                            const agent = agents.find((a) => a.email === value);
                                            setSelectedAgent(agent || null);
                                        }}
                                        placeholder={
                                            <span className="flex items-center gap-2 text-muted-foreground">
                                                <Search className="w-4 h-4" aria-hidden="true" />
                                                Search dispatcher
                                            </span>
                                        }
                                    />
                                </div>
                            </div>

                            {/* Requester ComboBox */}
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
                                    placeholder={
                                            <span className="flex items-center gap-2 text-muted-foreground">
                                                <Search className="w-4 h-4" aria-hidden="true" />
                                                Start typing requester name…
                                            </span>
                                        }
                                    search={requesterSearch}
                                    onSearchChange={setRequesterSearch}
                                    error={loadingRequester ? "Searching..." : undefined}
                                />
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
                                {loadingSubmit ? (
                                    <span className="flex items-center justify-center h-6 gap-2">
                                        <SpinnerCustom className="text-secondary size-5" />
                                        Creating...
                                    </span>
                                ) : (
                                    "Create Ticket"
                                )}
                            </Button>
                        </footer>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}