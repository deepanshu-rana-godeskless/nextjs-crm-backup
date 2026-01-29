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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, UserPlus, Users, Shield } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
    getCountryDialCodes,
    getTimezones,
    getListData,
    getSkillProficiencyLevels,
    searchLocations,
    createAgent,
} from "../../../services/index";
import type {
    RoleData,
    GroupData,
    SkillData,
    LocationData,
    SkillWithProficiency,
    CreateAgentPayload,
} from "../../../types/agents";
import type { CountryDialCode, Timezone } from "../../../types/requestor";

interface AddAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    maxAdminAllowed: number;
    onCreateSuccess?: () => void;
}

export function AddAgentDialog({
    open,
    onOpenChange,
    maxAdminAllowed,
    onCreateSuccess,
}: AddAgentDialogProps) {
    // ========================================================================
    // USER TYPE SELECTION
    // ========================================================================
    const [userType, setUserType] = React.useState<"Agent" | "Admin">("Agent");

    // ========================================================================
    // FORM STATE
    // ========================================================================
    const [firstName, setFirstName] = React.useState("");
    const [lastName, setLastName] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [selectedCountryCode, setSelectedCountryCode] = React.useState<string | null>(null);
    const [selectedCountryCodeId, setSelectedCountryCodeId] = React.useState<string>(""); // Country code like "IN"
    const [phoneNumber, setPhoneNumber] = React.useState("");
    const [selectedTimezone, setSelectedTimezone] = React.useState<string | null>(null);
    const [selectedSkill, setSelectedSkill] = React.useState<string | null>(null);
    const [selectedProficiency, setSelectedProficiency] = React.useState<string | null>(null);
    const [selectedGroup, setSelectedGroup] = React.useState<string | null>(null);
    const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);
    const [selectedLocationLabel, setSelectedLocationLabel] = React.useState<string>(""); // Store the display label
    const [locationSearch, setLocationSearch] = React.useState("");

    // ========================================================================
    // LOADING STATES
    // ========================================================================
    const [loadingInitialData, setLoadingInitialData] = React.useState(true);
    const [loadingProficiency, setLoadingProficiency] = React.useState(false);
    const [loadingLocations, setLoadingLocations] = React.useState(false);
    const [isCreating, setIsCreating] = React.useState(false);

    // ========================================================================
    // DATA STATES
    // ========================================================================
    const [countryCodes, setCountryCodes] = React.useState<CountryDialCode[]>([]);
    const [timezones, setTimezones] = React.useState<Timezone[]>([]);
    const [skills, setSkills] = React.useState<SkillData[]>([]);
    const [groups, setGroups] = React.useState<GroupData[]>([]);
    const [roles, setRoles] = React.useState<RoleData[]>([]);
    const [proficiencyLevels, setProficiencyLevels] = React.useState<string[]>([]);
    const [locations, setLocations] = React.useState<LocationData[]>([]);

    // ========================================================================
    // FETCH INITIAL DATA ON DIALOG OPEN
    // ========================================================================
    React.useEffect(() => {
        if (!open) return;

        const fetchData = async () => {
            setLoadingInitialData(true);
            try {
                const token = localStorage.getItem("token");
                if (!token) throw new Error("No access token found");

                // Parallel requests for better performance
                const [countriesRes, timezonesRes, listDataRes] = await Promise.all([
                    getCountryDialCodes(token),
                    getTimezones(token),
                    getListData(token),
                ]);

                // Set country codes
                if (countriesRes.status && countriesRes.data) {
                    setCountryCodes(countriesRes.data);
                }

                // Set timezones
                if (timezonesRes.status && timezonesRes.data) {
                    setTimezones(timezonesRes.data);
                }

                // Set skills, groups, roles from list data
                if (listDataRes.status && listDataRes.data?.[0]) {
                    setSkills(listDataRes.data[0].skill_data || []);
                    setGroups(listDataRes.data[0].group_data || []);
                    setRoles(listDataRes.data[0].role_data || []);
                }
            } catch (err: any) {
                console.error("Error fetching form data:", err);
                toast.error("Failed to load form data");
            } finally {
                setLoadingInitialData(false);
            }
        };

        fetchData();
    }, [open]);

    // ========================================================================
    // FETCH PROFICIENCY LEVELS WHEN SKILL IS SELECTED
    // ========================================================================
    React.useEffect(() => {
        if (!selectedSkill) {
            setProficiencyLevels([]);
            setSelectedProficiency(null);
            return;
        }

        const fetchProficiency = async () => {
            setLoadingProficiency(true);
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const response = await getSkillProficiencyLevels(token);
                if (response.status && response.data) {
                    setProficiencyLevels(response.data);
                    // Default to Beginner if available
                    if (response.data.includes("Beginner")) {
                        setSelectedProficiency("Beginner");
                    }
                }
            } catch (err) {
                console.error("Error fetching proficiency levels:", err);
            } finally {
                setLoadingProficiency(false);
            }
        };

        fetchProficiency();
    }, [selectedSkill]);

    // ========================================================================
    // SEARCH LOCATIONS WITH DEBOUNCE
    // ========================================================================
    React.useEffect(() => {
        if (!locationSearch || locationSearch.length < 1) {
            setLocations([]);
            return;
        }

        const timeoutId = setTimeout(async () => {
            setLoadingLocations(true);
            try {
                const token = localStorage.getItem("token");
                if (!token) return;

                const response = await searchLocations(token, locationSearch);
                if (response.status && response.data) {
                    setLocations(response.data);
                }
            } catch (err) {
                console.error("Error searching locations:", err);
            } finally {
                setLoadingLocations(false);
            }
        }, 300); // Debounce 300ms

        return () => clearTimeout(timeoutId);
    }, [locationSearch]);

    // ========================================================================
    // RESET FORM WHEN DIALOG CLOSES
    // ========================================================================
    React.useEffect(() => {
        if (!open) {
            resetForm();
        }
    }, [open]);

    // ========================================================================
    // HANDLE PROFICIENCY CLOSE (Default to Beginner if not selected)
    // ========================================================================
    const handleProficiencyChange = (value: string | null) => {
        if (value) {
            setSelectedProficiency(value);
        } else if (selectedSkill && proficiencyLevels.includes("Beginner")) {
            // If skill is selected but proficiency is cleared, default to Beginner
            setSelectedProficiency("Beginner");
        }
    };

    // ========================================================================
    // HANDLE COUNTRY CODE SELECTION
    // ========================================================================
    const handleCountryCodeChange = (value: string | null) => {
        setSelectedCountryCode(value);
        // Find the country code object to get the ISO code
        if (value) {
            const country = countryCodes.find((c) => c.dial_code === value);
            if (country) {
                setSelectedCountryCodeId(country.code);
            }
        } else {
            setSelectedCountryCodeId("");
        }
    };

    // ========================================================================
    // HANDLE LOCATION SELECTION
    // ========================================================================
    const handleLocationChange = (value: string | null) => {
        setSelectedLocation(value);
        // Store the label for display
        if (value) {
            const location = locations.find((l) => String(l.id) === value);
            if (location) {
                const label = `${location.name}${location.line1 ? `, ${location.line1}` : ""}${location.city ? `, ${location.city}` : ""}${location.state ? `, ${location.state}` : ""}`;
                setSelectedLocationLabel(label);
            }
        } else {
            setSelectedLocationLabel("");
        }
        // Clear search after selection
        setLocationSearch("");
    };

    // ========================================================================
    // VALIDATION & FORM HELPERS
    // ========================================================================
    const isFormValid =
        firstName.trim() !== "" &&
        lastName.trim() !== "" &&
        email.trim() !== "" &&
        selectedCountryCode !== null &&
        phoneNumber.trim() !== "" &&
        selectedTimezone !== null &&
        selectedGroup !== null &&
        selectedRole !== null &&
        selectedLocation !== null;

    const resetForm = () => {
        setUserType("Agent");
        setFirstName("");
        setLastName("");
        setEmail("");
        setSelectedCountryCode(null);
        setSelectedCountryCodeId("");
        setPhoneNumber("");
        setSelectedTimezone(null);
        setSelectedSkill(null);
        setSelectedProficiency(null);
        setSelectedGroup(null);
        setSelectedRole(null);
        setSelectedLocation(null);
        setSelectedLocationLabel("");
        setLocationSearch("");
        setLocations([]);
        setProficiencyLevels([]);
    };

    // ========================================================================
    // HANDLE FORM SUBMISSION
    // ========================================================================
    const handleCreateAgent = async () => {
        if (!isFormValid) return;

        setIsCreating(true);
        const toastId = toast.loading("Creating agent...");

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No access token found");

            // Build skills array if skill is selected
            const skillsPayload: SkillWithProficiency[] = [];
            if (selectedSkill) {
                const skillObj = skills.find((s) => String(s.id) === selectedSkill);
                if (skillObj) {
                    skillsPayload.push({
                        id: skillObj.id,
                        name: skillObj.name,
                        is_active: skillObj.is_active,
                        name_es: skillObj.name_es,
                        name_pt: skillObj.name_pt,
                        name_de: skillObj.name_de,
                        name_fr: skillObj.name_fr,
                        proficiency: selectedProficiency || "Beginner",
                    });
                }
            }

            // Get role fw_id for role_ids
            const selectedRoleObj = roles.find((r) => String(r.id) === selectedRole);
            const roleIds = selectedRoleObj ? [selectedRoleObj.fw_id] : [];

            // Get group group_id for group_ids
            const selectedGroupObj = groups.find((g) => String(g.id) === selectedGroup);
            const groupIds = selectedGroupObj ? [selectedGroupObj.group_id] : [];

            const payload: CreateAgentPayload = {
                first_name: firstName,
                last_name: lastName,
                email: email,
                country_code: selectedCountryCode!,
                code: selectedCountryCodeId,
                phone_number: phoneNumber,
                timezone: selectedTimezone!,
                group_ids: groupIds,
                role_ids: roleIds,
                location_id: selectedLocation!,
                agent_type: userType,
                skills: skillsPayload.length > 0 ? skillsPayload : undefined,
                language: "en",
                occasional: true,
                assendents: "",
                scoreboard_level_id: 1,
            };

            const response = await createAgent(token, payload);

            if (!response.status) {
                throw new Error("Failed to create agent");
            }

            toast.dismiss(toastId);
            toast.success("Agent created successfully");

            // Trigger parent to refresh list
            onCreateSuccess?.();

            // Reset and close
            resetForm();
            onOpenChange(false);
        } catch (err: any) {
            toast.dismiss(toastId);
            toast.error(err.message || "Failed to create agent");
        } finally {
            setIsCreating(false);
        }
    };

    // ========================================================================
    // COMBOBOX OPTIONS
    // ========================================================================
    const countryCodeOptions: ComboBoxOption[] = countryCodes
        .filter((c) => c?.dial_code && c?.name)
        .map((c) => ({
            value: c.dial_code,
            label: `${c.name} ${c.dial_code}`,
        }));

    const timezoneOptions: ComboBoxOption[] = timezones
        .filter((t) => t?.name)
        .map((t) => ({
            value: t.name,
            label: t.name,
        }));

    const skillOptions: ComboBoxOption[] = skills
        .filter((s) => s?.id && s?.name && s.is_active)
        .map((s) => ({
            value: String(s.id),
            label: s.name,
        }));

    const proficiencyOptions: ComboBoxOption[] = proficiencyLevels.map((p) => ({
        value: p,
        label: p,
    }));

    const groupOptions: ComboBoxOption[] = groups
        .filter((g) => g?.id && g?.name)
        .map((g) => ({
            value: String(g.id),
            label: g.name,
        }));

    const roleOptions: ComboBoxOption[] = roles
        .filter((r) => r?.id && r?.name)
        .map((r) => ({
            value: String(r.id),
            label: r.name,
        }));

    // Build location options - include selected location even if not in search results
    const locationOptionsFromSearch: ComboBoxOption[] = locations
        .filter((l) => l?.id && l?.name)
        .map((l) => ({
            value: String(l.id),
            label: `${l.name}${l.city ? `, ${l.city}` : ""}${l.state ? `, ${l.state}` : ""}`,
        }));
    
    // If we have a selected location that's not in the current search results, add it
    const locationOptions: ComboBoxOption[] = React.useMemo(() => {
        if (selectedLocation && selectedLocationLabel) {
            const existsInResults = locationOptionsFromSearch.some(opt => opt.value === selectedLocation);
            if (!existsInResults) {
                return [{ value: selectedLocation, label: selectedLocationLabel }, ...locationOptionsFromSearch];
            }
        }
        return locationOptionsFromSearch;
    }, [selectedLocation, selectedLocationLabel, locationOptionsFromSearch]);

    // ========================================================================
    // RENDER
    // ========================================================================
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl lg:max-w-2xl xl:max-w-2xl max-h-[90vh] flex flex-col p-0">
                <DialogHeader className="mb-4 px-6 pt-6 flex-shrink-0">
                    <DialogTitle className="flex items-center gap-2">
                        <UserPlus className="h-5 w-5 text-muted-foreground" />
                        Add New Agent
                    </DialogTitle>
                    <DialogDescription>
                        Fill in the details below to create a new agent or admin user.
                    </DialogDescription>
                </DialogHeader>

                <div className="overflow-y-auto flex-1 px-6">
                    {loadingInitialData ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <div className="space-y-6">
                        {/* Row 1: Choose User Type - Radio Cards */}
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium">Choose User Type</Label>
                                <p className="text-xs text-muted-foreground">
                                    Select the user that you want to create
                                </p>
                            </div>
                            <RadioGroup
                                value={userType}
                                onValueChange={(value) => setUserType(value as "Agent" | "Admin")}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                            >
                                {/* Agent Card */}
                                <label
                                    htmlFor="agent-type"
                                    className={cn(
                                        "flex items-start gap-4 rounded-lg border p-4 cursor-pointer transition-colors",
                                        userType === "Agent"
                                            ? "border-primary bg-primary/5"
                                            : "border-border hover:border-muted-foreground/50"
                                    )}
                                >
                                    <RadioGroupItem value="Agent" id="agent-type" className="mt-1" />
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-primary" />
                                            <span className="font-medium">Agents</span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Add agents with role as FA, FM and Dispatcher
                                        </p>
                                    </div>
                                </label>

                                {/* Admin Card */}
                                <label
                                    htmlFor="admin-type"
                                    className={cn(
                                        "flex items-start gap-4 rounded-lg border p-4 cursor-pointer transition-colors",
                                        userType === "Admin"
                                            ? "border-primary bg-primary/5"
                                            : "border-border hover:border-muted-foreground/50"
                                    )}
                                >
                                    <RadioGroupItem value="Admin" id="admin-type" className="mt-1" />
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Shield className="h-4 w-4 text-primary" />
                                            <span className="font-medium">Admins</span>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            You are allowed to add up to {maxAdminAllowed} admin users
                                        </p>
                                    </div>
                                </label>
                            </RadioGroup>
                        </div>

                        {/* Row 2: First Name & Last Name */}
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

                        {/* Row 3: Email & Timezone */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                            <div className="space-y-2">
                                <Label htmlFor="timezone">Timezone *</Label>
                                <ComboBox
                                    options={timezoneOptions}
                                    value={selectedTimezone}
                                    onChange={setSelectedTimezone}
                                    placeholder="Select timezone"
                                    disabled={isCreating}
                                />
                            </div>
                        </div>

                        {/* Row 4: Country Code & Phone Number */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="countryCode">Country Code *</Label>
                                <ComboBox
                                    options={countryCodeOptions}
                                    value={selectedCountryCode}
                                    onChange={handleCountryCodeChange}
                                    placeholder="Select country"
                                    disabled={isCreating}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Phone Number *</Label>
                                <Input
                                    id="phoneNumber"
                                    placeholder="Enter phone number"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    disabled={isCreating}
                                />
                            </div>
                        </div>

                        {/* Row 5: Skills, Proficiency (conditional), Group, Role */}
                        <div className={cn(
                            "grid gap-4",
                            selectedSkill 
                                ? "grid-cols-2 sm:grid-cols-4" 
                                : "grid-cols-1 sm:grid-cols-3"
                        )}>
                            <div className="space-y-2">
                                <Label htmlFor="skills">
                                    Skills <span className="text-xs text-muted-foreground">(Optional)</span>
                                </Label>
                                <ComboBox
                                    options={skillOptions}
                                    value={selectedSkill}
                                    onChange={setSelectedSkill}
                                    placeholder="Select skill"
                                    disabled={isCreating}
                                />
                            </div>

                            {/* Proficiency - Only show when skill is selected */}
                            {selectedSkill && (
                                <div className="space-y-2">
                                    <Label htmlFor="proficiency">Proficiency</Label>
                                    {loadingProficiency ? (
                                        <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                        </div>
                                    ) : (
                                        <ComboBox
                                            options={proficiencyOptions}
                                            value={selectedProficiency}
                                            onChange={handleProficiencyChange}
                                            placeholder="Proficiency"
                                            disabled={isCreating}
                                        />
                                    )}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="group">Group *</Label>
                                <ComboBox
                                    options={groupOptions}
                                    value={selectedGroup}
                                    onChange={setSelectedGroup}
                                    placeholder="Select group"
                                    disabled={isCreating}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="role">Role *</Label>
                                <ComboBox
                                    options={roleOptions}
                                    value={selectedRole}
                                    onChange={setSelectedRole}
                                    placeholder="Select role"
                                    disabled={isCreating}
                                />
                            </div>
                        </div>

                        {/* Row 6: Home Location (Searchable) */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Home Location *</Label>
                            <ComboBox
                                options={locationOptions}
                                value={selectedLocation}
                                onChange={handleLocationChange}
                                placeholder={loadingLocations ? "Searching..." : "Type to search location..."}
                                disabled={isCreating}
                                search={locationSearch}
                                onSearchChange={setLocationSearch}
                            />
                            {locationSearch && locations.length === 0 && !loadingLocations && (
                                <p className="text-xs text-muted-foreground">
                                    No locations found. Try a different search term.
                                </p>
                            )}
                        </div>
                    </div>
                )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0 sm:justify-between px-6 pb-3 flex-shrink-0 border-t pt-3">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isCreating}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreateAgent}
                        disabled={!isFormValid || isCreating || loadingInitialData}
                    >
                        {isCreating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Adding...
                            </>
                        ) : (
                            <>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Add User
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
