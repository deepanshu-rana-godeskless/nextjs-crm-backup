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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { exportTicketsZip } from "@/app/(main)/core/reports/services";

// Combination codes from AngularJS original
const COMBINATION_CODE: Record<string, number> = {
  scr: 0,
  scr_checklist: 1,
  scr_notes: 2,
  checklist: 3,
  checklist_notes: 4,
  scr_checklist_notes: 5,
};

function getCombinationCode(scr: boolean, checklist: boolean, notes: boolean): number | null {
  if (scr && checklist && notes) return COMBINATION_CODE.scr_checklist_notes;
  if (scr && checklist) return COMBINATION_CODE.scr_checklist;
  if (scr && notes) return COMBINATION_CODE.scr_notes;
  if (checklist && notes) return COMBINATION_CODE.checklist_notes;
  if (scr) return COMBINATION_CODE.scr;
  if (checklist) return COMBINATION_CODE.checklist;
  return null;
}

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTicketIds: number[];
}

export function ExportDialog({
  open,
  onOpenChange,
  selectedTicketIds,
}: ExportDialogProps) {
  const [scrEnabled, setScrEnabled] = React.useState(false);
  const [checklistEnabled, setChecklistEnabled] = React.useState(false);
  const [notesEnabled, setNotesEnabled] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);

  const notesDisabled = !scrEnabled && !checklistEnabled;

  // Reset notes when both SCR and Checklist are turned off
  React.useEffect(() => {
    if (notesDisabled) setNotesEnabled(false);
  }, [notesDisabled]);

  const combinationCode = getCombinationCode(scrEnabled, checklistEnabled, notesEnabled);
  const canExport = combinationCode !== null && selectedTicketIds.length > 0;

  const handleExport = async () => {
    if (combinationCode === null) return;
    setExporting(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      const res = await exportTicketsZip(token, {
        ticket_ids: selectedTicketIds,
        combination: combinationCode,
      });
      if (res.status && res.data?.[0]) {
        const refId = res.data[0].ref_id;
        toast.success(
          `Your export request has been received. Once processing is complete, the file will be available in Download History, using Reference ID: ${refId}.`
        );
        onOpenChange(false);
        resetSwitches();
      } else {
        toast.error("Export failed. Please try again.");
      }
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const resetSwitches = () => {
    setScrEnabled(false);
    setChecklistEnabled(false);
    setNotesEnabled(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetSwitches();
        onOpenChange(v);
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Export Tickets</DialogTitle>
          <DialogDescription>
            Review the guidelines below before downloading.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/50 p-4">
          <p className="text-sm font-medium text-blue-800 mb-2">
            Please review the guidelines below before downloading the file.
          </p>
          <ul className="space-y-1.5 text-sm text-blue-700">
            <li>
              <strong>Checklists:</strong> Checklists cannot be generated if
              they are not attached to the selected tickets.
            </li>
            <li>
              <strong>SCR Form:</strong> SCR forms cannot be generated if the
              visits against the selected tickets are not closed.
            </li>
            <li>
              <strong>Notes:</strong> Notes alone cannot be generated if one
              of the other options is not selected.
            </li>
            <li>
              <strong>Notes &amp; Checklist:</strong> Notes cannot be generated
              if the tickets selected do not have checklists.
            </li>
            <li>
              <strong>Notes &amp; SCR Form:</strong> Notes &amp; SCR forms
              cannot be generated if the visits against the selected tickets
              are not closed.
            </li>
            <li>
              <strong>Checklist &amp; SCR Form:</strong> Checklists and SCR
              forms cannot be generated if there is no checklist attached and
              the selected tickets/visits are open.
            </li>
          </ul>
        </div>

        {/* Switches */}
        <div className="flex items-center justify-between gap-8 pt-2">
          <div className="flex items-center gap-2">
            <Label htmlFor="scr-switch">SCR</Label>
            <Switch
              id="scr-switch"
              checked={scrEnabled}
              onCheckedChange={setScrEnabled}
              className="cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="checklist-switch">Checklist</Label>
            <Switch
              id="checklist-switch"
              checked={checklistEnabled}
              onCheckedChange={setChecklistEnabled}
              className="cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="notes-switch"
              className={notesDisabled ? "text-muted-foreground/50" : ""}
            >
              Notes
            </Label>
            <Switch
              id="notes-switch"
              checked={notesEnabled}
              onCheckedChange={setNotesEnabled}
              disabled={notesDisabled}
              className="cursor-pointer"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              resetSwitches();
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleExport} disabled={!canExport || exporting}>
            {exporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
