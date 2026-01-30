"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Calendar, CalendarClock, CalendarDays, ShieldCheck } from "lucide-react";

type Props = {
  isCalendarEnabled: boolean;
  calendarSync: {
    is_google_sync: boolean;
    is_outlook_sync: boolean;
  };
  userLicense: boolean;

  onCalendarEnableChange: (v: boolean) => void;
  onCalendarSyncChange: (v: Props["calendarSync"]) => void;
  onLicenseChange: (v: boolean) => void;
};

export default function AddOns({
  isCalendarEnabled,
  calendarSync,
  userLicense,
  onCalendarEnableChange,
  onCalendarSyncChange,
  onLicenseChange,
}: Props) {
  return (
    <div className="py-6 border-b last:border-b-0">
      <div className="flex flex-col md:flex-row md:items-start gap-6">
        {/* ================= LEFT COLUMN ================= */}
        <div className="flex-shrink-0 md:w-1/3">
          <h3 className="text-base font-semibold mb-2">Add-ons</h3>
          <p className="text-sm text-muted-foreground">
            Manage optional integrations and legal agreements for the mobile
            application.
          </p>
        </div>

        {/* ================= RIGHT COLUMN ================= */}
        <div className="flex-1 space-y-6 md:border-l md:pl-6">
          {/* ================= CALENDAR SYNC ================= */}
          <div className="flex items-center justify-between gap-6">
            {/* Text Container: Stacks Title and Description */}
            <div className="flex items-start gap-3 flex-1">
              {/* The Icon */}
              <Calendar className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />

              {/* The Text Column */}
              <div className="flex flex-col gap-1 flex-1">
                <Label className="font-medium text-sm">
                  Calendar Sync
                </Label>
                <p className="text-sm text-muted-foreground">
                  Sync job schedules with external calendar services.
                </p>
              </div>
            </div>
            <Switch
              checked={isCalendarEnabled}
              onCheckedChange={(checked) =>
                onCalendarEnableChange(!!checked)
              }
            />
          </div>

          {/* Child options */}
          {isCalendarEnabled && (
            <div className="ml-4 pl-4 border-l space-y-4">
              <div className="flex items-center justify-between gap-4">
                {/* <div className="flex flex-col gap-1 flex-1">
                    <Label className="font-medium text-sm">
                      Gmail Sync
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Sync job events with Google Calendar.
                    </p>
                  </div> */}

                <div className="flex items-start gap-3 flex-1">
                  {/* The Icon */}
                  <CalendarDays className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />

                  {/* The Text Column */}
                  <div className="flex flex-col gap-1 flex-1">
                    <Label className="font-medium text-sm">
                      Gmail Sync
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Sync job events with Google Calendar.
                    </p>
                  </div>
                </div>
                <Switch
                  checked={calendarSync.is_google_sync}
                  onCheckedChange={(checked) =>
                    onCalendarSyncChange({
                      ...calendarSync,
                      is_google_sync: !!checked,
                    })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  {/* The Icon */}
                  <CalendarClock className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />

                  {/* The Text Column */}
                  <div className="flex flex-col gap-1 flex-1">
                    <Label className="font-medium text-sm">
                      Outlook Sync
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Sync job events with Outlook Calendar.
                    </p>
                  </div>
                </div>
                <Switch
                  checked={calendarSync.is_outlook_sync}
                  onCheckedChange={(checked) =>
                    onCalendarSyncChange({
                      ...calendarSync,
                      is_outlook_sync: !!checked,
                    })
                  }
                />
              </div>
            </div>
          )}

          <Separator />

          {/* ================= EULA ================= */}
          <div className="flex items-center justify-between gap-4">


            <div className="flex items-start gap-3 flex-1">
              {/* The Icon */}
              <ShieldCheck className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />

              {/* The Text Column */}
              <div className="flex flex-col gap-1 flex-1">
                <Label className="font-medium text-sm">
                  End User License Agreement
                </Label>
                <p className="text-sm text-muted-foreground">
                  Require users to accept license terms before using the application.
                </p>
              </div>
            </div>
            <Switch
              checked={userLicense}
              onCheckedChange={(checked) => onLicenseChange(!!checked)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
