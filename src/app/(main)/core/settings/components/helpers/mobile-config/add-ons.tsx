"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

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
    <Card>
      <CardHeader>
        <CardTitle>Add-ons</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Calendar Sync (Parent) */}
        <div className="flex items-center gap-2">
          <Checkbox
            checked={isCalendarEnabled}
            onCheckedChange={(checked) =>
              onCalendarEnableChange(!!checked)
            }
          />
          <Label className="font-medium">Calendar Sync</Label>
        </div>

        {/* Child options */}
        {isCalendarEnabled && (
          <div className="ml-6 space-y-3">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={calendarSync.is_google_sync}
                onCheckedChange={(checked) =>
                  onCalendarSyncChange({
                    ...calendarSync,
                    is_google_sync: !!checked,
                  })
                }
              />
              <Label>Gmail Sync</Label>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                checked={calendarSync.is_outlook_sync}
                onCheckedChange={(checked) =>
                  onCalendarSyncChange({
                    ...calendarSync,
                    is_outlook_sync: !!checked,
                  })
                }
              />
              <Label>Outlook Sync</Label>
            </div>
          </div>
        )}

        <Separator />

        {/* EULA */}
        <div className="flex items-center gap-2">
          <Checkbox
            checked={userLicense}
            onCheckedChange={(checked) => onLicenseChange(!!checked)}
          />
          <Label>End User License Agreement</Label>
        </div>
      </CardContent>
    </Card>
  );
}
