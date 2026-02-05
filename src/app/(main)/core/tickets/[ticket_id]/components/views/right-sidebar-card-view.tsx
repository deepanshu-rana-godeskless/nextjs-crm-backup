import React, { useState, useEffect } from "react";
import type { Tag } from "@/components/ui/tag-input";
import { ComboBox } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Edit3, Check, X, Edit } from "lucide-react";
import { cn, formatToIST } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { TagInput } from "@/components/ui/tag-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TicketDetails } from "../../types/ticket-details";
import { authUtils } from "@/lib/auth-utils";
import { getCrmType } from "../../../lib/ticket-utils";
import {
  getRequestorDropdown,
  getTicketPriorities,
  getAssetTypes,
  getServiceCatalog,
  getTicketDropdownV2,
  getTicketListFilterData,
  updatePreferredChannel,
  updateTicketDetails,
} from "../../services";
import { CreateTicketSheet } from "../../../components/containers/create-ticket-sheet";
import { toast } from "sonner";
import { SpinnerCustom } from "@/components/ui/spinner";

// Global token
const token = authUtils.getToken();

/* ---------- Reusable Row ---------- */
const DetailRow = ({
  label,
  value,
  className = "",
  isEditing = false,
  inputType = "text",
  inputValue = "",
  onInputChange,
  inputProps = {},
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
  isEditing?: boolean;
  inputType?: string;
  inputValue?: string;
  onInputChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
}) => (
 <div className={cn("flex items-start justify-between w-full", className)}>
  <span className="text-sm font-medium text-muted-foreground">
    {label}
  </span>

  {isEditing ? (
    <input
      type={inputType}
      value={inputValue}
      onChange={onInputChange}
      className="text-sm font-semibold max-w-[60%] text-right border rounded px-2 py-1 bg-background"
      {...inputProps}
    />
  ) : (
    <span className="text-sm font-semibold max-w-[60%] text-right break-words whitespace-normal">{value}</span>
  )}
</div>
);

/* ---------- Description Display Component ---------- */
const DescriptionDisplay = ({ description, crmType }: { description: string; crmType: string }) => {
  if (crmType !== "GoDeskless") {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <button className="text-primary underline hover:no-underline text-sm font-semibold">
            View Description
          </button>
        </PopoverTrigger>
        <PopoverContent side="left" align="start" sideOffset={12} className="w-[400px] max-h-[300px] overflow-y-auto text-sm">
          <div
            dangerouslySetInnerHTML={{ __html: description }}
            className="prose prose-sm max-w-none"
          />
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="block max-w-[200px] truncate cursor-pointer text-sm font-semibold">
          {description}
        </span>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-xs">
        <p className="max-w-xs whitespace-normal break-words">{description}</p>
      </TooltipContent>
    </Tooltip>
  );
};

/* ---------- Props ---------- */
interface RightSidebarCardProps {
  ticket: TicketDetails | null;
  onTicketUpdate?: (updatedTicket: any) => void; // Callback to update parent ticket state
}

/* ---------- Component ---------- */
export default function RightSidebarCard({ ticket, onTicketUpdate }: RightSidebarCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDetails, setEditedDetails] = useState<TicketDetails | null>(null);
  const [dropdownData, setDropdownData] = useState<any>(null);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  const [tagObjects, setTagObjects] = useState<Tag[]>([]);
  const [preferredChannels, setPreferredChannels] = useState<string[]>([]);
  const [preferredChannelsLoading, setPreferredChannelsLoading] =
    useState(false);
  const [saving, setSaving] = useState(false);
  const [localTicket, setLocalTicket] = useState<TicketDetails | null>(ticket);
  const [detailEditSheetOpen, setDetailEditSheetOpen] = useState(false);

  // Memoized CRM type detection
  const crmType = React.useMemo(() => getCrmType(), []);

  /* Sync ticket */
  useEffect(() => {
    setLocalTicket(ticket);
  }, [ticket]);

  if (!localTicket) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <SpinnerCustom />
      </div>
    );
  }

  /* ---------- Helpers ---------- */
  const getInitialPreferredChannels = () => {
    if (!localTicket?.preferred_channel_selected) return [];
    return Object.entries(localTicket.preferred_channel_selected)
      .filter(([_, v]) => v)
      .map(([k]) => k);
  };

  const handleEdit = async () => {
    setDropdownLoading(true);
    try {
      if (!token) throw new Error("Missing auth token");
      const [
        requestors,
        priorities,
        assetTypes,
        serviceCatalog,
        ticketDropdown,
        ticketListFilter,
      ] = await Promise.all([
        getRequestorDropdown(token),
        getTicketPriorities(token),
        getAssetTypes(token),
        getServiceCatalog(token),
        getTicketDropdownV2(token),
        getTicketListFilterData(token),
      ]);

      setDropdownData({
        requestors,
        priorities,
        assetTypes,
        serviceCatalog,
        ticketDropdown,
        ticketListFilter,
      });

      setEditedDetails({ ...localTicket });

      const tags =
        localTicket?.tags?.trim() === ""
          ? []
          : localTicket?.tags
            ?.split(",")
            .map((t) => ({ id: t.trim(), text: t.trim() })) ?? [];

      setTagObjects(tags);
      setPreferredChannels(getInitialPreferredChannels());
      setIsEditing(true);
    } finally {
      setDropdownLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedDetails(null);
    setTagObjects([]);
    setPreferredChannels([]);
  };

  const handleInputChange = (
    field: string,
    value: any,
    nestedField?: string
  ) => {
    setEditedDetails((prev) => {
      if (!prev) return prev;
      if (nestedField) {
        return {
          ...prev,
          [field]: {
            ...(prev as any)[field],
            [nestedField]: value,
          },
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const getChangedFields = (original: any, edited: any): any => {
    const changed: any = {};
    Object.keys(edited).forEach((key) => {
      if (
        typeof edited[key] === "object" &&
        edited[key] !== null &&
        original[key]
      ) {
        const nested = getChangedFields(original[key], edited[key]);
        if (Object.keys(nested).length) changed[key] = nested;
      } else if (edited[key] !== original[key]) {
        changed[key] = edited[key];
      }
    });
    return changed;
  };

  const handleSave = async () => {
    if (!editedDetails || !localTicket) return;
    setSaving(true);

    const updatedDetails = {
      ...editedDetails,
      tags: tagObjects.map((t) => t.text).join(","),
    };

    const initialChannels = getInitialPreferredChannels();
    const hasPreferredChanged =
      preferredChannels.length !== initialChannels.length ||
      preferredChannels.some((c) => !initialChannels.includes(c));

    if (hasPreferredChanged) {
      if (token) {
        try {
          await updatePreferredChannel(
            token,
            localTicket.id,
            preferredChannels
          );
          toast.success("Preferred channels updated");
        } catch {
          toast.error("Failed to update preferred channels");
        }
      } else {
        toast.error("Authentication token missing. Cannot update preferred channels.");
      }
    }

    const changedFields = getChangedFields(localTicket, updatedDetails);
    if (!Object.keys(changedFields).length) {
      handleCancel();
      setSaving(false);
      return;
    }

    try {
      const payload: any = { id: localTicket.id };
      Object.entries(changedFields).forEach(([key, value]) => {
        if (key === "ticket_priority") {
          payload.priority = value;
        }
        else if (key === "assign_dispatcher") {
          // value is unknown, cast to expected type
          payload.assign_agent_email = (value as { email: string }).email;
        }
        else {
          payload[key] = value;
        }
      });
      if (token) {
        const res = await updateTicketDetails(token, localTicket.id, payload);
        if (res?.data?.[0]) {
          setLocalTicket(res.data[0]);
          toast.success("Ticket Details updated");
          handleCancel();
        } else {
          toast.error("Ticket Details Update failed");
        }
      } else {
        toast.error("Authentication token missing. Cannot update ticket details.");
      }
    } catch {
      toast.error("Error updating ticket");
    } finally {
      setSaving(false);
    }
  };

  const details = isEditing && editedDetails ? editedDetails : localTicket;
  return (
    <Card className="p-4 rounded-lg shadow-sm bg-muted dark:bg-background border p-3">
      <div className="flex flex-col gap-4">
        {/* Section Title with Edit/Save/Cancel buttons */}
        <div className="flex items-center justify-between w-full">
          <Label className="text-lg font-semibold text-foreground">Details</Label>
          {!isEditing ? (
            crmType === "GoDeskless" && (
              <div className="flex gap-1">
                {/* <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Quick edit"
                  className="p-2"
                  onClick={handleEdit}
                  disabled={dropdownLoading || saving || localTicket?.ticket_type === 'Asset Replenish'}
                >
                  <Edit3 className="w-3 h-3" />
                </Button> */}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label="Detailed edit"
                  className="p-2"
                  onClick={() => setDetailEditSheetOpen(true)}
                  disabled={dropdownLoading || saving || localTicket?.ticket_type === 'Asset Replenish'}
                >
                  <Edit className="w-3 h-3" />
                </Button>
              </div>
            )
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                aria-label="Save details"
                className="p-2"
                onClick={handleSave}
                disabled={saving}
              >
                <Check className="w-3 h-3 text-green-600" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Cancel editing"
                className="p-2"
                onClick={handleCancel}
                disabled={saving}
              >
                <X className="w-3 h-3 text-red-600" />
              </Button>
            </div>
          )}
        </div>

        {/* Description */}
        <DetailRow
          label="Description"
          isEditing={isEditing}
          inputValue={details.description || ''}
          onInputChange={e => handleInputChange('description', e.target.value)}
          value={
            <DescriptionDisplay
              description={details.description || '—'}
              crmType={crmType || 'GoDeskless'}
            />
          }
        />


        {/* Status as ComboBox in edit mode */}
        <DetailRow
          label="Status"
          isEditing={false}
          value={
            isEditing && dropdownData?.ticketListFilter?.data?.[0]?.status_list ? (
              <ComboBox
                options={dropdownData.ticketListFilter.data[0].status_list.map((s: any) => ({ value: s.name, label: s.name }))}
                value={editedDetails?.ticket_status || ''}
                onChange={val => handleInputChange('ticket_status', val || '')}
                placeholder="Select status"
                disabled={dropdownLoading}
              />
            ) : (
              <span>{details.ticket_status || '—'}</span>
            )
          }
        />

        {/* Priority as ComboBox in edit mode */}
        <DetailRow
          label="Priority"
          isEditing={false}
          value={
            isEditing && dropdownData?.priorities?.data?.[0]?.result ? (
              <ComboBox
                options={dropdownData.priorities.data[0].result.map((p: any) => ({ value: p.name, label: p.value }))}
                value={editedDetails?.ticket_priority || ''}
                onChange={val => handleInputChange('ticket_priority', val || '')}
                placeholder="Select priority"
                disabled={dropdownLoading}
              />
            ) : (
              <span>{details.ticket_priority || '—'}</span>
            )
          }
        />


        {/* Type as ComboBox in edit mode */}
        <DetailRow
          label="Type"
          isEditing={false}
          value={
            isEditing && dropdownData?.ticketDropdown?.data?.[0]?.ticket_type_data ? (
              <ComboBox
                options={dropdownData.ticketDropdown.data[0].ticket_type_data.map((t: any) => ({ value: t.name, label: t.name }))}
                value={editedDetails?.ticket_type || ''}
                onChange={val => handleInputChange('ticket_type', val || '')}
                placeholder="Select type"
                disabled={dropdownLoading}
              />
            ) : (
              <span>{details.ticket_type || '—'}</span>
            )
          }
        />

        <DetailRow label="Reported On" value={formatToIST(details.reported_date, { second: undefined })} />

        <Label className="mt-2 text-lg font-semibold text-foreground">Dispatcher Info</Label>
        {/* Dispatcher Name as ComboBox in edit mode, Email/Phone always disabled */}
        <DetailRow
          label="Name"
          isEditing={false}
          value={
            isEditing && dropdownData?.ticketListFilter?.data?.[0]?.fr_list ? (
              <ComboBox
                options={dropdownData.ticketListFilter.data[0].fr_list.map((d: any) => ({
                  value: d.email,
                  label: d.full_name,
                }))}
                value={editedDetails?.assign_dispatcher?.email || ''}
                onChange={(val) =>
                  handleInputChange("assign_dispatcher", val || "", "email")
                }
                placeholder="Select dispatcher"
                disabled={dropdownLoading}
              />
            ) : (
              details.assign_dispatcher?.full_name || '—'
            )
          }
        />
        <DetailRow
          label="Email"
          isEditing={false}
          value={
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate block cursor-pointer">{details.assign_dispatcher?.email || '—'}</span>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <span className="break-words whitespace-normal">{details.assign_dispatcher?.email || '—'}</span>
              </TooltipContent>
            </Tooltip>
          }
        />
        <DetailRow
          label="Phone"
          isEditing={false}
          value={details.assign_dispatcher?.phone_number || '—'}
        />

        <Label className="mt-2 text-lg font-semibold text-foreground">Location Info</Label>
        <DetailRow
          label="Location"
          isEditing={false}
          value={
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate block cursor-pointer">{details.location_address?.location_name || '—'}</span>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <span className="break-words whitespace-normal">{details.location_address?.location_name || '—'}</span>
              </TooltipContent>
            </Tooltip>
          }
        />
        <DetailRow
          label="Street"
          isEditing={false}
          value={
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate block cursor-pointer">
                  {details.location_address?.street1
                    ? `${details.location_address.street1}`
                    : '—'}
                </span>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <span className="break-words whitespace-normal">
                  {details.location_address?.street1
                    ? `${details.location_address.street1}${details.location_address.city ? ', ' + details.location_address.city : ''}`
                    : '—'}
                </span>
              </TooltipContent>
            </Tooltip>
          }
        />
        <DetailRow
          label="City"
          isEditing={false}
          value={
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate block cursor-pointer">
                  {details.location_address?.city
                    ? `${details.location_address.city}`
                    : '—'}
                </span>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <span className="break-words whitespace-normal">
                  {details.location_address?.city
                    ? `${details.location_address.city}`
                    : '—'}
                </span>
              </TooltipContent>
            </Tooltip>
          }
        />
        <DetailRow
          label="State"
          isEditing={false}
          value={details.location_address?.state || '—'}
        />
        <DetailRow
          label="Country"
          isEditing={false}
          value={details.location_address?.country || '—'}
        />

        <Label className="mt-2 text-lg font-semibold text-foreground">Additional Properties</Label>
        <DetailRow
          label="Service Catalog"
          isEditing={false}
          value={details.sc_name || '—'}
        />

        <DetailRow
          label="Associated Assets"
          value={
            details.associated_assets?.length ? (
              <div className="flex flex-col items-end gap-1">
                {details.associated_assets.map((asset: any) => (
                  <span key={asset.id} className="truncate">
                    {asset.name}
                  </span>
                ))}
              </div>
            ) : (
              "—"
            )
          }
        />

        <DetailRow
          label="Source"
          isEditing={false}
          value={details.source || '—'}
        />
        {/* Skill as ComboBox in edit mode */}
        <DetailRow
          label="Skill"
          isEditing={false}
          value={
            isEditing && dropdownData?.ticketDropdown?.data?.[0]?.skill_data ? (
              <ComboBox
                options={dropdownData.ticketDropdown.data[0].skill_data.map((s: any) => ({ value: s.id, label: s.name }))}
                value={editedDetails?.skill || ''}
                onChange={val => handleInputChange('skill', val || '')}
                placeholder="Select skill"
                disabled={dropdownLoading}
              />
            ) : (
              details.skill || '—'
            )
          }
        />
        <DetailRow
          label="Tags"
          className="items-start"
          isEditing={false}
          value={
            isEditing ? (
              <TagInput
                tags={tagObjects}
                setTags={setTagObjects}
                placeholder="Add tags"
              />
            ) : (
              <span className="text-sm font-semibold tracking-tight text-foreground whitespace-normal break-words">
                {details.tags || "—"}
              </span>
            )
          }
        />
        {/* Preferred Channel */}
        <DetailRow
          label={
            <>
              Preferred<br />Channel
            </>
          }
          isEditing={false}
          value={
            isEditing ? (
              <div className="flex gap-4">
                {ticket && ticket.preferred_channel_selected && Object.keys(ticket.preferred_channel_selected).map((channel) => (
                  <label key={channel} className="flex items-center gap-1 cursor-pointer">
                    <Checkbox
                      checked={preferredChannels.includes(channel)}
                      onCheckedChange={checked => {
                        setPreferredChannels((prev) =>
                          checked
                            ? [...prev, channel]
                            : prev.filter((c) => c !== channel)
                        );
                      }}
                      disabled={preferredChannelsLoading}
                    />
                    <span className="capitalize text-sm">{channel}</span>
                  </label>
                ))}
              </div>
            ) : (
              details.preferred_channel_selected
                ? Object.entries(details.preferred_channel_selected)
                  .filter(([_, v]) => v)
                  .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1))
                  .join(', ') || '—'
                : '—'
            )
          }
        />
      </div>

      {/* Detailed Edit Sheet */}
      <CreateTicketSheet
        open={detailEditSheetOpen}
        onOpenChange={setDetailEditSheetOpen}
        mode="edit"
        ticketData={localTicket}
        ticketId={localTicket?.id}
        onUpdateSuccess={(updatedTicket) => {
          // Update the local ticket data with the updated ticket
          setLocalTicket(updatedTicket);
        }}
        onTicketUpdate={onTicketUpdate}
      />
    </Card>
  );
}
