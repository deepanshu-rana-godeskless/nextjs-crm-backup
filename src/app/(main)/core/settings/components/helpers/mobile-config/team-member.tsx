"use client";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type TeamMemberValue = {
    team_member_with_log: boolean;
    team_member_with_map: boolean;
    team_member_with_calender: boolean;
};

const LABEL_MAP: Record<keyof TeamMemberValue, string> = {
    team_member_with_calender: "Calendar",

    team_member_with_log: "Log",
    team_member_with_map: "Map",
};

type Props = {
    value: TeamMemberValue;
    onChange: (v: TeamMemberValue) => void;
};

export default function TeamMember({ value, onChange }: Props) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Team Member view for Manager</CardTitle>
            </CardHeader>

            <CardContent className="grid grid-cols-3 gap-x-16 gap-y-6">
                {(Object.keys(LABEL_MAP) as Array<keyof TeamMemberValue>).map(
                    (key) => (
                        <div key={key} className="flex items-center gap-2">
                            <Checkbox
                                checked={value[key]}
                                onCheckedChange={(checked) =>
                                    onChange({ ...value, [key]: !!checked })
                                }
                            />
                            <Label>{LABEL_MAP[key]}</Label>
                        </div>
                    )
                )}
            </CardContent>

        </Card>
    );
}
