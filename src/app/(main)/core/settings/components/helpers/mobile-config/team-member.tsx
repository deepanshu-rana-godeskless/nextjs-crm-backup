"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Calendar, Map, ScrollText, LucideIcon } from "lucide-react";

type TeamMemberValue = {
  team_member_with_log: boolean;
  team_member_with_map: boolean;
  team_member_with_calender: boolean;
};

const OPTION_META: Record<
  keyof TeamMemberValue,
  {
    label: string;
    description: string;
    icon: LucideIcon;
  }
> = {
  team_member_with_calender: {
    label: "Calendar",
    description: "View scheduled jobs and assignments for team members.",
    icon: Calendar,
  },
  team_member_with_map: {
    label: "Map",
    description: "View real-time technician locations on the map.",
    icon: Map,
  },
  team_member_with_log: {
    label: "Log",
    description: "View activity logs and job history of team members.",
    icon: ScrollText,
  },
};

type Props = {
  value: TeamMemberValue;
  onChange: (v: TeamMemberValue) => void;
};

export default function TeamMember({ value, onChange }: Props) {
  return (
    <div className="py-6 border-b last:border-b-0">
      <div className="flex flex-col md:flex-row md:items-start gap-6">
        {/* ================= LEFT COLUMN ================= */}
        <div className="flex-shrink-0 md:w-1/3">
          <h3 className="text-base font-semibold mb-2">
            Team Member View for Manager
          </h3>
          <p className="text-sm text-muted-foreground">
            Control which information managers can view for team members in the
            mobile application.
          </p>
        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="flex-1 space-y-6 md:border-l md:pl-6">
          {(Object.keys(OPTION_META) as Array<keyof TeamMemberValue>).map(
            (key) => {
              const Icon = OPTION_META[key].icon;

              return (
                <div
                  key={key}
                  className="flex items-start justify-between gap-6"
                >
                  {/* LEFT: icon + text */}
                  <div className="flex items-start gap-3">
                    <Icon className="h-4 w-4 mt-1 text-muted-foreground shrink-0" />

                    <div>
                      <Label className="text-sm font-medium">
                        {OPTION_META[key].label}
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        {OPTION_META[key].description}
                      </p>
                    </div>
                  </div>

                  {/* RIGHT: switch */}
                  <Switch
                    checked={value[key]}
                    onCheckedChange={(checked) =>
                      onChange({ ...value, [key]: !!checked })
                    }
                  />
                </div>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
}
