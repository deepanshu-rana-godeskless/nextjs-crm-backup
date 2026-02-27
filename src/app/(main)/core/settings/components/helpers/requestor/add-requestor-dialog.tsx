"use client";

import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2, Plus, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import {
    getCountryDialCodes,
    getTimezones,
    getAllLocations,
    createRequestor,
    updateRequestor,
} from "../../../services/index";
import type {
    CountryDialCode,
    Timezone,
    LocationOption,
    CreateRequestorPayload,
    UpdateRequestorPayload,
    RequestorItem,
} from "../../../types/requestor";

interface AddRequestorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    mode?: "add" | "edit"; // "add" for new, "edit" for existing
    editData?: RequestorItem; // Required when mode="edit"
    onCreateSuccess?: () => void;
}

export function AddRequestorDialog({
    open,
    onOpenChange,
    mode = "add",
    editData,
    onCreateSuccess,
}: AddRequestorDialogProps) {
    // ========================================================================
    // FORM STATE
    // ========================================================================

    const [firstName, setFirstName] = React.useState("");
    const [lastName, setLastName] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [selectedCountryCode, setSelectedCountryCode] =
        React.useState<string | null>(null);
    const [phoneNumber, setPhoneNumber] = React.useState("");
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(
        null
    );
    const [selectedTimezone, setSelectedTimezone] = React.useState<string | null>(
        null
    );

    // ========================================================================
    // LOADING STATES
    // ========================================================================

    const [loadingCountryCodes, setLoadingCountryCodes] = React.useState(true);
    const [loadingTimezones, setLoadingTimezones] = React.useState(true);
    const [loadingLocations, setLoadingLocations] = React.useState(true);
    const [isCreating, setIsCreating] = React.useState(false);

    // ========================================================================
    // COMBO BOX DATA
    // ========================================================================

    const [countryCodes, setCountryCodes] = React.useState<CountryDialCode[]>([]);
    const [timezones, setTimezones] = React.useState<Timezone[]>([]);
    const [locations, setLocations] = React.useState<LocationOption[]>([]);

    // ========================================================================
    // FETCH DATA ON DIALOG OPEN
    // ========================================================================

    React.useEffect(() => {
        if (!open) return;

        const fetchData = async () => {
            try {
                const token = localStorage.getItem("token");

                // Parallel requests for better performance
                const [countriesRes, timezonesRes, locationsRes] =
                    await Promise.all([
                        getCountryDialCodes(token || ""),
                        getTimezones(token || ""),
                        getAllLocations(token || ""),
                    ]);

                // Set country codes
                if (countriesRes.status && countriesRes.data) {
                    setCountryCodes(countriesRes.data);
                }
                setLoadingCountryCodes(false);

                // Set timezones
                if (timezonesRes.status && timezonesRes.data) {
                    setTimezones(timezonesRes.data);
                }
                setLoadingTimezones(false);

                // Set locations
                if (locationsRes.status && locationsRes.data) {
                    // Handle nested array structure from API - flatten it
                    const locationsList = (Array.isArray(locationsRes.data[0]) 
                        ? locationsRes.data[0] 
                        : locationsRes.data) as LocationOption[];
                    setLocations(locationsList);
                }
                setLoadingLocations(false);

                // ========================================================================
                // PRE-POPULATE FIELDS FOR EDIT MODE
                // ========================================================================
                if (mode === "edit" && editData) {
                    // Basic fields
                    setFirstName(editData.user?.first_name || "");
                    setLastName(editData.user?.last_name || "");
                    setEmail(editData.user?.email || "");
                    setPhoneNumber(editData.user?.phone_number || "");

                    // Match Country Code: Compare dial_code with country_code, store ISO code
                    if (editData.user?.country_code && countriesRes.status && countriesRes.data) {
                        const matchedCountry = countriesRes.data.find(
                            (c) => c.dial_code === editData.user?.country_code
                        );
                        if (matchedCountry) {
                            setSelectedCountryCode(matchedCountry.code);
                        }
                    }

                    // Match Timezone: Compare name with fw_time_zone
                    if (editData.user?.fw_time_zone && timezonesRes.status && timezonesRes.data) {
                        const matchedTimezone = timezonesRes.data.find(
                            (t) => t.name === editData.user?.fw_time_zone
                        );
                        if (matchedTimezone) {
                            setSelectedTimezone(matchedTimezone.name);
                        }
                    }

                    // Match Location: Compare name with location.name
                    if (editData.location && locationsRes.status && locationsRes.data) {
                        const locationsList = (Array.isArray(locationsRes.data[0])
                            ? locationsRes.data[0]
                            : locationsRes.data) as LocationOption[];
                        const matchedLocation = locationsList.find(
                            (l) => l.name === editData.location?.name
                        );
                        if (matchedLocation) {
                            setSelectedLocation(String(matchedLocation.id));
                        }
                    }
                }
            } catch (err: any) {
                console.error("Error fetching form data:", err);
                setLoadingCountryCodes(false);
                setLoadingTimezones(false);
                setLoadingLocations(false);
            }
        };

        fetchData();
    }, [open, mode, editData]);

    // ========================================================================
    // RESET FORM WHEN DIALOG CLOSES
    // ========================================================================

    React.useEffect(() => {
        if (!open) {
            resetForm();
        }
    }, [open]);

    // ========================================================================
    // VALIDATION & FORM HELPERS
    // ========================================================================

    const isFormValid =
        firstName.trim() !== "" &&
        lastName.trim() !== "" &&
        email.trim() !== "" &&
        selectedCountryCode !== null &&
        phoneNumber.trim() !== "" &&
        selectedLocation !== null;

    const resetForm = () => {
        setFirstName("");
        setLastName("");
        setEmail("");
        setSelectedCountryCode(null);
        setPhoneNumber("");
        setSelectedLocation(null);
        setSelectedTimezone(null);
    };

    // ========================================================================
    // Phone Number Input Handler - Only allow numbers, +, and -
    // ========================================================================
    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Only allow digits (0-9), plus (+), and minus (-)
        const filtered = value.replace(/[^0-9+\-]/g, '');
        setPhoneNumber(filtered);
    };

    // ========================================================================
    // HANDLE FORM SUBMISSION
    // ========================================================================

    const handleAddRequestor = async () => {
        if (!isFormValid) return;

        setIsCreating(true);
        const isEditing = mode === "edit" && editData;
        const loadingMessage = isEditing ? "Updating requestor..." : "Creating requestor...";
        const toastId = toast.loading(loadingMessage);

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No access token found");

            if (isEditing) {
                // ========================================================================
                // EDIT MODE: Call updateRequestor API
                // ========================================================================
                // Defensive: Use user.id as primary ID source, fallback to top-level id
                const requestorId = editData.user?.id || editData.id;
                if (!requestorId || requestorId === undefined) {
                    throw new Error("Invalid requestor ID: cannot identify requestor for update");
                }

                const updatePayload: UpdateRequestorPayload = {
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    country_code: countryCodes.find((c) => c.code === selectedCountryCode)?.dial_code || selectedCountryCode!,
                    phone_number: phoneNumber,
                    location: parseInt(selectedLocation!),
                    timezone: selectedTimezone || undefined,
                };

                const response = await updateRequestor(token, requestorId, updatePayload);

                if (!response.status) {
                    throw new Error("Failed to update requestor");
                }

                toast.dismiss(toastId);
                toast.success("Requestor updated successfully");
            } else {
                // ========================================================================
                // ADD MODE: Call createRequestor API
                // ========================================================================
                const createPayload: CreateRequestorPayload = {
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    country_code: countryCodes.find((c) => c.code === selectedCountryCode)?.dial_code || selectedCountryCode!,
                    phone_number: phoneNumber,
                    location: parseInt(selectedLocation!),
                    timezone: selectedTimezone || undefined,
                };

                const response = await createRequestor(token, createPayload);

                if (!response.status) {
                    throw new Error("Failed to create requestor");
                }

                toast.dismiss(toastId);
                toast.success("Requestor created successfully");
            }

            // Trigger parent to refresh list (works for both add and edit)
            onCreateSuccess?.();

            // Reset and close
            resetForm();
            onOpenChange(false);
        } catch (err: any) {
            toast.dismiss(toastId);
            toast.error(err.message || (isEditing ? "Failed to update requestor" : "Failed to create requestor"));
        } finally {
            setIsCreating(false);
        }
    };

    // ========================================================================
    // COMBOBOX OPTIONS (Memoized to prevent search filtering issues)
    // ========================================================================

    const countryCodeOptions: ComboBoxOption[] = React.useMemo(
        () => countryCodes
            .filter((c) => c?.dial_code && c?.name && c?.code)
            .map((c) => ({
                value: c.code,
                label: `${c.name} (${c.dial_code})`,
            })),
        [countryCodes]
    );

    const locationOptions: ComboBoxOption[] = React.useMemo(
        () => locations
            .filter((l) => l?.id && l?.name)
            .map((l) => ({
                value: String(l.id),
                label: `${l.name}${l.city ? `, ${l.city}` : ""}${l.state ? `, ${l.state}` : ""}`,
            })),
        [locations]
    );

    const timezoneOptions: ComboBoxOption[] = React.useMemo(
        () => timezones
            .filter((t) => t?.name)
            .map((t) => ({
                value: t.name,
                label: t.name,
            })),
        [timezones]
    );

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="mb-4">
                    <DialogTitle className="flex items-center gap-2">
                        {mode === "edit" ? (
                            <Pencil className="h-5 w-5 text-muted-foreground" />
                        ) : (
                            <Plus className="h-5 w-5 text-muted-foreground" />
                        )}
                        {mode === "edit" ? "Edit Requestor" : "Add New Requestor"}
                    </DialogTitle>

                    <DialogDescription>
                        {mode === "edit"
                            ? "Update the requestor details below."
                            : "Fill in the details below to create a new requestor."}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Row 1: First Name & Last Name */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="firstName">First Name *</Label>
                            <Input
                                id="firstName"
                                placeholder="Enter first name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                disabled={isCreating}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="lastName">Last Name *</Label>
                            <Input
                                id="lastName"
                                placeholder="Enter last name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                disabled={isCreating}
                            />
                        </div>
                    </div>

                    {/* Row 2: Email */}
                    <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="Enter email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isCreating}
                        />
                    </div>

                    {/* Row 3: Country Code & Phone Number */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="countryCode">Country Code *</Label>
                            {loadingCountryCodes ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : countryCodes.length === 0 ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                                    No data available
                                </div>
                            ) : (
                                <ComboBox
                                    options={countryCodeOptions}
                                    value={selectedCountryCode}
                                    onChange={setSelectedCountryCode}
                                    placeholder="Select country"
                                    disabled={isCreating}
                                />
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number *</Label>
                            <Input
                                id="phoneNumber"
                                placeholder="Enter phone number"
                                value={phoneNumber}
                                onChange={handlePhoneNumberChange}
                                disabled={isCreating}
                            />
                        </div>
                    </div>

                    {/* Row 4: Location & Timezone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="location">Location *</Label>
                            {loadingLocations ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : locations.length === 0 ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                                    No data available
                                </div>
                            ) : (
                                <ComboBox
                                    options={locationOptions}
                                    value={selectedLocation}
                                    onChange={setSelectedLocation}
                                    placeholder="Select location"
                                    disabled={isCreating}
                                />
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="timezone">
                                Timezone <span className="text-xs text-muted-foreground">(Optional)</span>
                            </Label>
                            {loadingTimezones ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                            ) : timezones.length === 0 ? (
                                <div className="h-10 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                                    No data available
                                </div>
                            ) : (
                                <ComboBox
                                    options={timezoneOptions}
                                    value={selectedTimezone}
                                    onChange={setSelectedTimezone}
                                    placeholder="Select timezone"
                                    disabled={isCreating}
                                />
                            )}
                        </div>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0 sm:justify-between mt-8">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isCreating}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleAddRequestor}
                        disabled={!isFormValid || isCreating}
                        >
                        {isCreating ? (
                            <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {mode === "edit" ? "Updating..." : "Adding..."}
                            </>
                        ) : mode === "edit" ? (
                            <>
                            <Save className="mr-2 h-4 w-4" />
                            Update Requestor
                            </>
                        ) : (
                            <>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Requestor
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
