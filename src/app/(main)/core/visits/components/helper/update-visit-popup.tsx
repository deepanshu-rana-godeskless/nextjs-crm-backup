"use client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { TimePicker } from "antd";

type Agent = {
  agent_id: number;
  users_id: number;
  field_rep_name: string;
};
export default function UpdateVisitPopUp({
  open,
  onClose,
  allGroups,
  selectedGroupId,
  onGroupChange,
  agents,
  onAgentSelected,
  expectedStartTime,
  expectedEndTime,
  onStartTimeChange,
  onEndTimeChange,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  allGroups: any[];
  selectedGroupId: string | null;
  onGroupChange: (id: string | null) => void;
  agents: Agent[];
  onAgentSelected: (agent: Agent) => void;
  expectedStartTime: string | null;
  expectedEndTime: string | null;
  onStartTimeChange: (time: string | null) => void;
  onEndTimeChange: (time: string | null) => void;
  onConfirm: () => void;

}) {
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  // const [selectedGroupIdz, setSelectedGroupId] = useState<string | null>(null);
  const [groupSearch, setGroupSearch] = useState("");

  const [agentSearch, setAgentSearch] = useState("");

  function generateTimeOptions(step = 15) {
    const options: { value: string; label: string }[] = [];

    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += step) {
        const hour12 = h % 12 === 0 ? 12 : h % 12;
        const ampm = h < 12 ? "AM" : "PM";

        const minutes = String(m).padStart(2, "0");
        const label = `${hour12}:${minutes} ${ampm}`;

        // value stays 24h-safe for backend conversion
        const value = `${String(h).padStart(2, "0")}:${minutes}`;

        options.push({ value, label });
      }
    }

    return options;
  }

  const timeOptions = generateTimeOptions(15);
  const groupOptions: ComboBoxOption[] = allGroups.map((g) => ({
    value: String(g.id),
    label: g.name,
    group_id: g.id,
  }));
  const agentOptions: ComboBoxOption[] = agents.map((a) => ({
    value: String(a.agent_id),
    label: a.field_rep_name,
    agent_id: a.agent_id,
    users_id: a.users_id,
  }));

  /* ✅ Called when agent is selected */
  const handleAgentChange = (agentId: string | null) => {
    setSelectedAgentId(agentId);

    const selectedAgent = agents.find(
      (a) => String(a.agent_id) === agentId
    );

    if (selectedAgent) {
      console.log("Selected agent:", selectedAgent);
      onAgentSelected(selectedAgent); // 🔥 call parent / API
    }
  };
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent forceMount className="sm:max-w-xl p-0 [&>button]:hidden">
        <DialogHeader className="relative px-6 py-6 bg-primary text-primary-foreground rounded-t-lg">
          <DialogTitle className="text-center">Update Visit</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4"
            onClick={onClose}
          >
            ✕
          </Button>
        </DialogHeader>

        <div className="px-6 py-6 space-y-6">
          <div>
            <p className="font-medium mb-3">Select Expected Time</p>
            <div className="px-6 py-6 space-y-4">
              {/* Start Time */}
              <div className="grid grid-cols-3 items-center gap-2">
                <span>Start Time :</span>
                {/* <input
                  type="time"
                  className="w-40 border rounded px-2 py-1"
                  value={expectedStartTime}
                  step={900} // 15 min
                  onChange={(e) => onStartTimeChange(e.target.value)}
                /> */}
                {/* <TimePicker
                  value={expectedStartTime}generateTimeOptions
                  onChange={onStartTimeChange}
                  minuteStep={15}
                /> */}

                <ComboBox
                  options={timeOptions}
                  value={expectedStartTime}
                  placeholder="Select time"
                  onChange={onStartTimeChange}
                />
              </div>

              {/* End Time */}
              <div className="grid grid-cols-3 items-center gap-4">
                <span>End Time :</span>
                {/* <input
                  type="time"
                  className="col-span-2 border rounded px-2 py-1"
                  value={expectedEndTime}
                  onChange={(e) => onEndTimeChange(e.target.value)}
                /> */}
                <ComboBox
                  options={timeOptions}
                  value={expectedEndTime}
                  placeholder="Select time"
                  onChange={onEndTimeChange}
                />
              </div>
            </div>
          </div>
          <div>
            <p className="font-medium mb-3">Select Group</p>
            <ComboBox
              options={groupOptions}
              value={selectedGroupId}
              placeholder="Select group"
              search={groupSearch}
              onSearchChange={setGroupSearch}
              onChange={onGroupChange}
            />
          </div>
          <div>
            <p className="font-medium mb-3">Select Field Agent</p>
            <ComboBox
              options={agentOptions}
              value={selectedAgentId}
              placeholder="Select field agent"
              search={agentSearch}
              onSearchChange={setAgentSearch}
              onChange={handleAgentChange}
            />
          </div>
        </div>

        <div className="flex justify-end border-t px-6 py-4">
          <Button onClick={() => {
            onConfirm();
            onClose();
          }}>Ok</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
