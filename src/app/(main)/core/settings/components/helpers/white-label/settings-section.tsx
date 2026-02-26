import { ReactNode } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export default function SettingsSection({
  title,
  description,
  children,
}: SettingsSectionProps) {
  return (
    <Card className="rounded-2xl shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="text-lg tracking-tight">
            {title}
          </CardTitle>

          {description && (
            <CardDescription className="mt-1 leading-relaxed">
              {description}
            </CardDescription>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {children}
      </CardContent>
    </Card>
  );
};