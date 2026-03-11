"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, UserPlus, Users, Shield, AlertTriangle, Edit, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getCountryDialCodes, getTimezones, getListData, getSkillProficiencyLevels, searchLocations, createAgent, getAgentDetails, updateAgent, getManagersList, } from "../../../services/index";
import { capitalizeFirstLetter, getFieldAgentLabel, validatePhoneNumber, processPhoneNumberInput } from "../../../lib/agents-utils";
import type { RoleData, GroupData, SkillData, LocationData, SkillWithProficiency, CreateAgentPayload, AgentRow, AgentDetailData, UpdateAgentPayload, ManagerData, } from "../../../types/agents";
import type { CountryDialCode, Timezone } from "../../../types/requestor";

interface AddAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    maxAdminAllowed: number;
    onCreateSuccess?: () => void;
    // Edit mode props
    editAgent?: AgentRow | null;
    isEditMode?: boolean;
}

export function AddAgentDialog({
    open,
    onOpenChange,
    maxAdminAllowed,
    onCreateSuccess,
    editAgent = null,
    isEditMode = false,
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
    const [agentSkills, setAgentSkills] = React.useState<Array<{ skillId: string; skillName: string; proficiency: string }>>([]);
    const [selectedGroup, setSelectedGroup] = React.useState<string | null>(null);
    const [selectedRole, setSelectedRole] = React.useState<string | null>(null);
    const [selectedLocation, setSelectedLocation] = React.useState<string | null>(null);
    const [selectedLocationLabel, setSelectedLocationLabel] = React.useState<string>(""); // Store the display label
    const [selectedLocationObject, setSelectedLocationObject] = React.useState<LocationData | null>(null);
    const [locationSearch, setLocationSearch] = React.useState("");
    const [phoneNumberError, setPhoneNumberError] = React.useState<string | null>(null);

    // ========================================================================
    // EDIT MODE STATE
    // ========================================================================
    const [originalAgentData, setOriginalAgentData] = React.useState<AgentDetailData | null>(null);
    const [originalLocation, setOriginalLocation] = React.useState<LocationData | null>(null);
    const [loadingAgentDetails, setLoadingAgentDetails] = React.useState(false);
    const [goDesklessError, setGoDesklessError] = React.useState<string | null>(null);

    // ========================================================================
    // LOADING STATES
    // ========================================================================
    const [loadingInitialData, setLoadingInitialData] = React.useState(true);
    const [loadingProficiency, setLoadingProficiency] = React.useState(false);
    const [loadingLocations, setLoadingLocations] = React.useState(false);
    const [loadingManagers, setLoadingManagers] = React.useState(false);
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
    const [managers, setManagers] = React.useState<ManagerData[]>([]);
    const [selectedManager, setSelectedManager] = React.useState<string | null>(null);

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
                const [countriesRes, timezonesRes, listDataRes, managersRes] = await Promise.all([
                    getCountryDialCodes(token),
                    getTimezones(token),
                    getListData(token),
                    getManagersList(token),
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

                // Set managers from managers list API
                if (managersRes.status && managersRes.data?.[0]) {
                    setManagers(managersRes.data[0]);
                }

                // If edit mode, fetch agent details
                if (isEditMode && editAgent) {
                    setLoadingAgentDetails(true);
                    try {
                        const agentDetailsRes = await getAgentDetails(token, editAgent.id);
                        if (agentDetailsRes.agent_data) {
                            const agentData = agentDetailsRes.agent_data;
                            setOriginalAgentData(agentData);
                            setGoDesklessError(null);

                            // Populate form fields
                            setFirstName(agentData.first_name || "");
                            setLastName(agentData.last_name || "");
                            setEmail(agentData.email || "");
                            setPhoneNumber(agentData.phone_number || "");

                            // Set country code if available
                            if (agentData.country_code && countriesRes.data) {
                                const country = countriesRes.data.find((c: CountryDialCode) => c.dial_code === agentData.country_code);
                                if (country) {
                                    setSelectedCountryCode(country.dial_code);
                                    setSelectedCountryCodeId(country.code);
                                }
                            }

                            // Set timezone - match fw_time_zone with timezone options
                            if (agentData.fw_time_zone && timezonesRes.data) {
                                const matchingTimezone = timezonesRes.data.find(
                                    (t: Timezone) => t.name.toLowerCase().includes(agentData.fw_time_zone.toLowerCase()) ||
                                        agentData.fw_time_zone.toLowerCase().includes(t.name.split('/').pop()?.toLowerCase() || '')
                                );
                                if (matchingTimezone) {
                                    setSelectedTimezone(matchingTimezone.name);
                                }
                            }

                            // Set role from role_list or role_id
                            // Special case: if role === "Other", use additional_role instead
                            if (listDataRes.data?.[0]?.role_data) {
                                const roleData = listDataRes.data[0].role_data;
                                let matchingRole = null;

                                if (agentData.role === "Other" && agentData.additional_role) {
                                    // When role is "Other", match by additional_role name
                                    matchingRole = roleData.find((r: RoleData) => r.name === agentData.additional_role);
                                } else if (agentData.role_id) {
                                    // Standard case: match by role_id
                                    matchingRole = roleData.find((r: RoleData) => r.id === agentData.role_id);
                                }
                                if (matchingRole) {
                                    setSelectedRole(String(matchingRole.id));
                                }
                            }

                            // Set group from group_data response
                            if (listDataRes.data?.[0]?.group_data && agentDetailsRes.group_data?.length > 0) {
                                const groupData = listDataRes.data[0].group_data;
                                const firstGroupName = agentDetailsRes.group_data[0].name;
                                const matchingGroup = groupData.find((g: GroupData) => g.name === firstGroupName);
                                if (matchingGroup) {
                                    setSelectedGroup(String(matchingGroup.id));
                                }
                            }

                            // Set all skills from skills response
                            if (agentDetailsRes.skills && agentDetailsRes.skills.length > 0) {
                                const skillData = listDataRes.data?.[0]?.skill_data || [];
                                const skillsArray: Array<{ skillId: string; skillName: string; proficiency: string }> = [];
                                
                                agentDetailsRes.skills.forEach((apiSkill: any) => {
                                    const matchingSkill = skillData.find((s: SkillData) => s.id === apiSkill.id || s.name === apiSkill.name);
                                    if (matchingSkill && apiSkill.proficiency) {
                                        skillsArray.push({
                                            skillId: String(matchingSkill.id),
                                            skillName: matchingSkill.name,
                                            proficiency: apiSkill.proficiency,
                                        });
                                    }
                                });
                                
                                if (skillsArray.length > 0) {
                                    setAgentSkills(skillsArray);
                                }
                            }

                            // Set location from location response
                            if (agentDetailsRes.location) {
                                const loc = agentDetailsRes.location;
                                setOriginalLocation(loc);
                                setSelectedLocation(String(loc.id));
                                setSelectedLocationObject(loc);
                                const label = `${loc.name}${loc.line1 ? `, ${loc.line1}` : ""}${loc.city ? `, ${loc.city}` : ""}${loc.state ? `, ${loc.state}` : ""}`;
                                setSelectedLocationLabel(label);
                                // Add to locations array so it appears in dropdown
                                setLocations([loc]);
                            }

                            // Set manager if available
                            // Match manager by email from the agent's manager field
                            if (agentData.manager && managersRes.status && managersRes.data?.[0]) {
                                const managersList = managersRes.data[0];
                                const matchingManager = managersList.find((m: ManagerData) => m.email === agentData.manager);
                                if (matchingManager) {
                                    setSelectedManager(String(matchingManager.id));
                                }
                            }
                        }
                    } catch (err: any) {
                        console.error("Error fetching agent details:", err);
                        // Check if this is the GoDeskless user error
                        if (err?.response?.data?.error_code === 2127 || err?.response?.data?.msg === "User is not GoDeskless user.") {
                            setGoDesklessError("This user is not a GoDeskless user and cannot be edited. Please contact support if you need to manage this user.");
                        } else {
                            toast.error("Failed to load agent details");
                        }
                    } finally {
                        setLoadingAgentDetails(false);
                    }
                }
            } catch (err: any) {
                console.error("Error fetching form data:", err);
                toast.error("Failed to load form data");
            } finally {
                setLoadingInitialData(false);
            }
        };

        fetchData();
    }, [open, isEditMode, editAgent]);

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

    // clear manager when role no longer requires it, and clear skills when role is not Field Agent
    React.useEffect(() => {
        if (!shouldShowManagerComboBox() && selectedManager) {
            setSelectedManager(null);
        }
        if (!shouldShowSkillsSection() && agentSkills.length > 0) {
            setAgentSkills([]);
            setSelectedSkill(null);
            setSelectedProficiency(null);
        }
    }, [selectedRole, roles]);


    // should disable all fields when GoDeskless error
    const isDisabled = goDesklessError !== null || isCreating;

    // handle proficiency close (default to beginner if not selected)
    const handleProficiencyChange = (value: string | null) => {
        if (value) {
            setSelectedProficiency(value);
        } else if (selectedSkill && proficiencyLevels.includes("Beginner")) {
            // If skill is selected but proficiency is cleared, default to Beginner
            setSelectedProficiency("Beginner");
        }
    };


    // handle country code change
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

    // handle location change
    const handleLocationChange = (value: string | null) => {
        setSelectedLocation(value);
        // Store the label for display and get full location data
        if (value) {
            const location = locations.find((l) => String(l.id) === value);
            if (location) {
                const label = `${location.name}${location.line1 ? `, ${location.line1}` : ""}${location.city ? `, ${location.city}` : ""}${location.state ? `, ${location.state}` : ""}`;
                setSelectedLocationLabel(label);
                // Store the full location object for use in payload
                setSelectedLocationObject(location);
                // Update locations array to include this location for later use in payload
                setLocations([location]);
            }
        } else {
            setSelectedLocationLabel("");
            setSelectedLocationObject(null);
            setLocations([]);
        }
        // Clear search after selection
        setLocationSearch("");
    };

    // VALIDATION & FORM HELPERS
    // Phone number handler
    const handlePhoneNumberChange = (value: string) => {
        const { digitsOnly, error } = processPhoneNumberInput(value);
        setPhoneNumber(digitsOnly);
        setPhoneNumberError(error);
    };

    const isFormValid = isEditMode
        ? firstName.trim() !== "" &&
        lastName.trim() !== "" &&
        selectedTimezone !== null &&
        selectedGroup !== null &&
        selectedRole !== null &&
        selectedLocation !== null
        : firstName.trim() !== "" &&
        lastName.trim() !== "" &&
        email.trim() !== "" &&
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
        setPhoneNumberError(null);
        setSelectedTimezone(null);
        setSelectedSkill(null);
        setSelectedProficiency(null);
        setAgentSkills([]);
        setSelectedGroup(null);
        setSelectedRole(null);
        setSelectedLocation(null);
        setSelectedLocationLabel("");
        setSelectedLocationObject(null);
        setLocationSearch("");
        setLocations([]);
        setProficiencyLevels([]);
        setSelectedManager(null);
        // Reset edit mode state
        setOriginalAgentData(null);
        setOriginalLocation(null);
    };

    // ========================================================================
    // HANDLE SKILL ADDITION TO LIST
    // ========================================================================
    const handleAddSkill = () => {
        if (!selectedSkill || !selectedProficiency) {
            toast.error("Please select both skill and proficiency");
            return;
        }

        // Find skill name from skills array
        const skillObj = skills.find((s) => String(s.id) === selectedSkill);
        if (!skillObj) return;

        // Check if this skill is already added
        if (agentSkills.some((s) => s.skillId === selectedSkill)) {
            toast.error("This skill is already added");
            return;
        }

        // Add to list
        setAgentSkills([
            ...agentSkills,
            {
                skillId: selectedSkill,
                skillName: skillObj.name,
                proficiency: selectedProficiency,
            },
        ]);

        // Reset selection
        setSelectedSkill(null);
        setSelectedProficiency(null);
        setProficiencyLevels([]);
    };

    // ========================================================================
    // HANDLE SKILL REMOVAL FROM LIST
    // ========================================================================
    const handleRemoveSkill = (skillId: string) => {
        setAgentSkills(agentSkills.filter((s) => s.skillId !== skillId));
    };


    //Check if selected role should show manager combobox
    //Shows if: role name matches fieldAgentLabel OR role name is "Troubleshooter"

    const shouldShowManagerComboBox = (): boolean => {
        if (!selectedRole || roles.length === 0) return false;

        const selectedRoleObj = roles.find((r) => String(r.id) === selectedRole);
        if (!selectedRoleObj) return false;

        const fieldAgentLabel = getFieldAgentLabel();
        return selectedRoleObj.name === fieldAgentLabel || selectedRoleObj.name === "Troubleshooter";
    };

    // Check if selected role should show skills section
    // Shows only if: role name matches fieldAgentLabel (Field Agent)
    const shouldShowSkillsSection = (): boolean => {
        if (!selectedRole || roles.length === 0) return false;

        const selectedRoleObj = roles.find((r) => String(r.id) === selectedRole);
        if (!selectedRoleObj) return false;

        const fieldAgentLabel = getFieldAgentLabel();
        return selectedRoleObj.name === fieldAgentLabel;
    };

    /**
     * Get selected manager's email for payload
     */
    const getSelectedManagerEmail = (): string | undefined => {
        if (!selectedManager || managers.length === 0) return undefined;
        const manager = managers.find((m) => String(m.id) === selectedManager);
        return manager?.email;
    };

    // ========================================================================
    // HANDLE FORM SUBMISSION (Create or Update)
    // ========================================================================
    const handleSubmit = async () => {
        if (!isFormValid) return;

        setIsCreating(true);
        const toastId = toast.loading(isEditMode ? "Updating agent..." : "Creating agent...");

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No access token found");

            // Build skills array from agentSkills list
            const skillsPayload: SkillWithProficiency[] = [];
            agentSkills.forEach((agentSkill) => {
                const skillObj = skills.find((s) => String(s.id) === agentSkill.skillId);
                if (skillObj) {
                    skillsPayload.push({
                        id: skillObj.id,
                        name: skillObj.name,
                        is_active: skillObj.is_active,
                        name_es: skillObj.name_es,
                        name_pt: skillObj.name_pt,
                        name_de: skillObj.name_de,
                        name_fr: skillObj.name_fr,
                        proficiency: agentSkill.proficiency,
                    });
                }
            });

            // Get role object
            const selectedRoleObj = roles.find((r) => String(r.id) === selectedRole);
            const roleIds = selectedRoleObj ? [selectedRoleObj.fw_id] : [];

            // Get group object
            const selectedGroupObj = groups.find((g) => String(g.id) === selectedGroup);
            const groupIds = selectedGroupObj ? [selectedGroupObj.group_id] : [];

            if (isEditMode && originalAgentData && editAgent) {
                // UPDATE MODE
                // Get location data - use selectedLocationObject if available (newly selected), otherwise fall back to original
                const locationData: LocationData = selectedLocationObject || originalLocation || {} as LocationData;

                const updatePayload: UpdateAgentPayload = {
                    // Required IDs
                    id: originalAgentData.user_id,
                    agent_id: originalAgentData.agent_id,
                    // Editable fields
                    first_name: capitalizeFirstLetter(firstName),
                    last_name: capitalizeFirstLetter(lastName),
                    email: originalAgentData.email, // Keep original email
                    phone_number: phoneNumber || "",
                    country_code: selectedCountryCode || "",
                    code: selectedCountryCodeId || "",
                    fw_time_zone: selectedTimezone?.split('/').pop() || originalAgentData.fw_time_zone,
                    timezone: selectedTimezone || originalAgentData.fw_time_zone,
                    // Role
                    role: selectedRoleObj?.name || originalAgentData.role,
                    role_id: selectedRoleObj?.id || originalAgentData.role_id,
                    role_ids: roleIds,
                    role_list: selectedRoleObj ? [selectedRoleObj.name] : originalAgentData.role_list,
                    // Group
                    group: selectedGroupObj?.name || "",
                    group_id: selectedGroupObj?.id || 0,
                    group_name: selectedGroupObj ? [selectedGroupObj.name] : originalAgentData.group_name,
                    // Location
                    location: locationData,
                    // Skills
                    skills: skillsPayload,
                    // Copied from original data
                    additional_role: originalAgentData.additional_role,
                    date_joined: originalAgentData.date_joined,
                    full_name: originalAgentData.full_name,
                    is_delete: originalAgentData.is_delete,
                    user_id: originalAgentData.user_id,
                    is_deactivated: originalAgentData.is_deactivated,
                    phone_with_code: `${selectedCountryCode || ""}${phoneNumber}`,
                    profile_pic: originalAgentData.profile_pic,
                    dedicated_location: originalAgentData.dedicated_location,
                    dedicated_loc_id: null,
                    multi_role: originalAgentData.multi_role,
                    last_activity: originalAgentData.last_activity,
                    agent_roles: originalAgentData.agent_roles,
                    agent_type: selectedRoleObj?.name || originalAgentData.agent_type,
                    user_source: originalAgentData.user_source,
                    manager: getSelectedManagerEmail() || originalAgentData.manager,
                };

                const response = await updateAgent(token, updatePayload);

                if (!response.status) {
                    throw new Error("Failed to update agent");
                }

                toast.dismiss(toastId);
                toast.success("Agent updated successfully");
            } else {
                // CREATE MODE
                const payload: CreateAgentPayload = {
                    first_name: capitalizeFirstLetter(firstName),
                    last_name: capitalizeFirstLetter(lastName),
                    email: email,
                    country_code: selectedCountryCode || "",
                    code: selectedCountryCodeId || "",
                    phone_number: phoneNumber || "",
                    timezone: selectedTimezone!,
                    group_ids: groupIds,
                    role_ids: roleIds,
                    location_id: selectedLocation!,
                    agent_type: selectedRoleObj?.name || "Agent",
                    skills: skillsPayload,
                    language: "en",
                    occasional: true,
                    assendents: getSelectedManagerEmail() || "",
                    scoreboard_level_id: 1,
                };

                const response = await createAgent(token, payload);

                if (!response.status) {
                    throw new Error("Failed to create agent");
                }

                toast.dismiss(toastId);
                toast.success("Agent created successfully");
            }

            // Trigger parent to refresh list
            onCreateSuccess?.();

            // Reset and close
            resetForm();
            onOpenChange(false);
        } catch (err: any) {
            toast.dismiss(toastId);
            toast.error(err.message || (isEditMode ? "Failed to update agent" : "Failed to create agent"));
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

    // Build manager options
    const managerOptions: ComboBoxOption[] = managers
        .filter((m) => m?.id && m?.full_name && m?.email)
        .map((m) => ({
            value: String(m.id),
            label: m.full_name,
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
                        {isEditMode ? (
                            <>
                                <Edit className="h-5 w-5 text-muted-foreground" />
                                Edit Agent
                            </>
                        ) : (
                            <>
                                <UserPlus className="h-5 w-5 text-muted-foreground" />
                                Add New Agent
                            </>
                        )}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditMode
                            ? "Update the agent details below."
                            : "Fill in the details below to create a new agent or admin user."}
                    </DialogDescription>
                </DialogHeader>

                <div className="overflow-y-auto flex-1 px-6">
                    <div className="space-y-6">
                        {/* GoDeskless Error Alert */}
                        {goDesklessError && (
                            <Alert variant="destructive">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertDescription>{goDesklessError}</AlertDescription>
                            </Alert>
                        )}
                        {/* Row 1: Choose User Type - Radio Cards */}
                        <div className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium">Choose User Type</Label>
                                <p className="text-xs text-muted-foreground">
                                    Select the user that you want to create
                                </p>
                            </div>
                            {isEditMode && (
                                <Alert variant="default" className="border-amber-500/50 bg-amber-500/10">
                                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                                    <AlertDescription className="text-amber-600 dark:text-amber-400">
                                        User type cannot be changed once the agent is created.
                                    </AlertDescription>
                                </Alert>
                            )}
                            <RadioGroup
                                value={userType}
                                onValueChange={(value) => setUserType(value as "Agent" | "Admin")}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                                disabled={isEditMode || isDisabled}
                            >
                                {/* Agent Card */}
                                <label
                                    htmlFor="agent-type"
                                    className={cn(
                                        "flex items-start gap-4 rounded-lg border p-4 transition-colors",
                                        isEditMode ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                                        userType === "Agent"
                                            ? "border-primary bg-primary/5"
                                            : "border-border hover:border-muted-foreground/50"
                                    )}
                                >
                                    <RadioGroupItem value="Agent" id="agent-type" className="mt-1" disabled={isEditMode} />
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
                                        "flex items-start gap-4 rounded-lg border p-4 transition-colors",
                                        isEditMode ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                                        userType === "Admin"
                                            ? "border-primary bg-primary/5"
                                            : "border-border hover:border-muted-foreground/50"
                                    )}
                                >
                                    <RadioGroupItem value="Admin" id="admin-type" className="mt-1" disabled={isEditMode} />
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
                                    disabled={isDisabled}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                    id="lastName"
                                    placeholder="Enter last name"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    disabled={isDisabled}
                                />
                            </div>
                        </div>

                        {/* Row 3: Email & Timezone */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email {isEditMode ? "" : "*"}</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isCreating || isEditMode}
                                    className={isEditMode ? "bg-muted cursor-not-allowed" : ""}
                                />
                                {isEditMode && (
                                    <p className="text-xs text-muted-foreground">
                                        Email cannot be changed once the agent is created.
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="timezone">Timezone *</Label>
                                <ComboBox
                                    options={timezoneOptions}
                                    value={selectedTimezone}
                                    onChange={setSelectedTimezone}
                                    placeholder="Select timezone"
                                    disabled={isDisabled}
                                />
                            </div>
                        </div>

                        {/* Row 4: Country Code & Phone Number */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="countryCode">Country Code</Label>
                                <ComboBox
                                    options={countryCodeOptions}
                                    value={selectedCountryCode}
                                    onChange={handleCountryCodeChange}
                                    placeholder="Select country"
                                    disabled={isDisabled}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Phone Number</Label>
                                <Input
                                    id="phoneNumber"
                                    placeholder="Enter phone number (7-15 digits)"
                                    value={phoneNumber}
                                    onChange={(e) => handlePhoneNumberChange(e.target.value)}
                                    disabled={isDisabled}
                                    type="tel"
                                    className={phoneNumberError ? "border-red-500" : ""}
                                />
                                {phoneNumberError && (
                                    <p className="text-xs text-red-500 mt-1">{phoneNumberError}</p>
                                )}
                            </div>
                        </div>

                        {/* Row 5: Group, Role & Manager */}
                        <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${shouldShowManagerComboBox() ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
                            {/* Group */}
                            <div className="space-y-2">
                                <Label htmlFor="group">Group *</Label>
                                <ComboBox
                                    options={groupOptions}
                                    value={selectedGroup}
                                    onChange={setSelectedGroup}
                                    placeholder="Select group"
                                    disabled={isDisabled}
                                />
                            </div>

                            {/* Role */}
                            <div className="space-y-2">
                                <Label htmlFor="role">Role *</Label>
                                <ComboBox
                                    options={roleOptions}
                                    value={selectedRole}
                                    onChange={setSelectedRole}
                                    placeholder="Select role"
                                    disabled={isDisabled}
                                />
                            </div>

                            {/* Manager */}
                            {shouldShowManagerComboBox() && (
                                <div className="space-y-2">
                                    <Label htmlFor="manager">
                                        Manager <span className="text-xs text-muted-foreground">(Optional)</span>
                                    </Label>
                                    <ComboBox
                                        options={managerOptions}
                                        value={selectedManager}
                                        onChange={setSelectedManager}
                                        placeholder={loadingManagers ? "Loading managers..." : "Select manager"}
                                        disabled={isDisabled || loadingManagers}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Row 6: Skills, Proficiency & Add Button - Only show for Field Agent role */}
                        {shouldShowSkillsSection() && (
                        <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="skills">
                                        Skills <span className="text-xs text-muted-foreground">(Optional)</span>
                                    </Label>
                                    <ComboBox
                                        options={skillOptions}
                                        value={selectedSkill}
                                        onChange={setSelectedSkill}
                                        placeholder="Select skill"
                                        disabled={isDisabled}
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
                                                disabled={isDisabled}
                                            />
                                        )}
                                    </div>
                                )}

                                {/* Add Skill Button */}
                                {selectedSkill && (
                                    <div className="space-y-2">
                                        <Label className="text-xs opacity-0">Add</Label>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleAddSkill}
                                            disabled={isDisabled || !selectedProficiency}
                                            className="w-full"
                                        >
                                            <Plus className="h-4 w-4 mr-2" />
                                            Add Skill
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Skills Preview List */}
                            {agentSkills.length > 0 && (
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Selected Skills:</Label>
                                    <div className="flex flex-wrap gap-2">
                                        {agentSkills.map((skill) => (
                                            <div
                                                key={skill.skillId}
                                                className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-md px-3 py-2 text-sm"
                                            >
                                                <div className="flex-1">
                                                    <span className="font-medium">{skill.skillName}</span>
                                                    <span className="text-xs text-muted-foreground ml-2">({skill.proficiency})</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveSkill(skill.skillId)}
                                                    disabled={isDisabled}
                                                    className="text-destructive hover:text-destructive/80"
                                                    title="Remove skill"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        )}

                        {/* Row 6: Home Location (Searchable) */}
                        <div className="space-y-2">
                            <Label htmlFor="location">Home Location *</Label>
                            <ComboBox
                                options={locationOptions}
                                value={selectedLocation}
                                onChange={handleLocationChange}
                                placeholder={loadingLocations ? "Searching..." : "Type to search location..."}
                                disabled={isDisabled || loadingLocations}
                                search={locationSearch}
                                onSearchChange={setLocationSearch}
                                className="mt-4 mb-2"
                            />
                            {locationSearch && locations.length === 0 && !loadingLocations && (
                                <p className="text-xs text-muted-foreground">
                                    No locations found. Try a different search term.
                                </p>
                            )}
                        </div>
                    </div>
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
                        onClick={handleSubmit}
                        disabled={!isFormValid || isCreating || loadingInitialData || loadingAgentDetails || goDesklessError !== null}
                    >
                        {isCreating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {isEditMode ? "Updating..." : "Adding..."}
                            </>
                        ) : isEditMode ? (
                            <>
                                <Edit className="mr-2 h-4 w-4" />
                                Update User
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
