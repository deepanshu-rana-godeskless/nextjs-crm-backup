"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowRight,Bell } from "lucide-react";

interface AlertCard {
  id: number;
  title: string;
  metadata: string;
  avatarFallback?: string;
  avatarImage?: string;
  avatarEmoji?: string;
}

const ALERTS_DATA: AlertCard[] = [
  {
    id: 1,
    title: "Low Stock: Printer Ink Cartridges",
    metadata: "12 units left · Warehouse: MH Central",
    avatarImage: "/fieldlink/assets/alerts/lowstockalert.png",
    avatarEmoji: "📉",
  },
  {
    id: 2,
    title: "Inactive Asset Detected: Dell 5440",
    metadata: "Last active 12 days ago · Assigned to NY Office",
    avatarImage: "/fieldlink/assets/alerts/dell.png",
    avatarEmoji: "💻",
  },
  {
    id: 3,
    title: "Assets Ready for Deployment",
    metadata: "719 INV idle · location: Dallas Warehouse",
    avatarImage: "/fieldlink/assets/alerts/readfordeployment.png",
    avatarEmoji: "📦",
  },
  {
    id: 4,
    title: "Maintenance Due: Cisco Router",
    metadata: "Due in 2 days · Assigned to Emma Davis",
    avatarImage: "/fieldlink/assets/alerts/wrench.png",
    avatarEmoji: "🛠️",
  },
  {
    id: 5,
    title: "Critical Asset Health: Epson Projector",
    metadata: "Health: Critical · Last active 25 days ago",
    avatarImage: "/fieldlink/assets/alerts/epson.png",
    avatarEmoji: "🚨",
  },
  {
    id: 6,
    title: "Customer Attention Needed: Emily",
    metadata: "3 assets inactive · Last deployment 5 days ago",
    avatarImage: "/fieldlink/assets/alerts/alert.png",
    avatarEmoji: "⚠️",
  },
  {
    id: 7,
    title: "High Utilization: Mumbai Region",
    metadata: "92% assets deployed · Low idle inventory",
    avatarImage: "/fieldlink/assets/alerts/uptrend.png",
    avatarEmoji: "📈",
  },
  {
    id: 8,
    title: "Aging Inventory: MacBook Pro 16",
    metadata: "Idle for 142 days · Warehouse: Dallas",
    avatarImage: "/fieldlink/assets/alerts/stock.png",
    avatarEmoji: "⏱️",
  },
];

export function AssetsLifecycleTrend() {
  return (
    <Card className="flex flex-col h-full min-h-[160px] max-h-[420px] py-2 gap-2 rounded-sm">
      {/* Header */}
      <CardHeader className="pb-2 pt-3 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          {/* <span className="text-base">🔔</span> */}
        <div className="bg-muted rounded-lg p-1.5 text-muted-foreground">
          <Bell className="w-5 h-5" />
        </div>
          <p className="text-sm font-semibold">Alerts & Notifications</p>
        </div>
      </CardHeader>

      {/* Content — scrollable list */}
      <CardContent className="flex-1 px-3 py-0 overflow-hidden">
        <ScrollArea className="h-full [&_[data-slot=scroll-area-scrollbar]]:w-1.5 [&_[data-slot=scroll-area-thumb]]:bg-muted-foreground/20">
          <div className="flex flex-col gap-2 pr-2 pb-2">
            {ALERTS_DATA.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-3 rounded-xs bg-muted/50 px-1 py-2.5 hover:bg-muted transition-colors cursor-pointer group"
              >
                {/* Avatar */}
                {alert.avatarEmoji ? (
                  <div className="h-10 w-10 shrink-0 flex items-center justify-center text-2xl">
                    {alert.avatarEmoji}
                  </div>
                ) : (
                  <Avatar className="h-10 w-10 shrink-0">
                    {alert.avatarImage && (
                      <AvatarImage
                        src={alert.avatarImage}
                        alt={alert.title}
                        className="object-contain p-1"
                      />
                    )}
                    <AvatarFallback className="text-[10px] font-semibold bg-background">
                      {alert.avatarFallback}
                    </AvatarFallback>
                  </Avatar>
                )}

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate leading-tight">
                    {alert.title}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate mt-0.5 leading-tight">
                    {alert.metadata}
                  </p>
                </div>

                {/* Arrow */}
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
