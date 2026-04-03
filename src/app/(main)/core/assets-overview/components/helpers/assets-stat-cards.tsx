"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatCard {
  id: number;
  title: string;
}

const STAT_CARDS: StatCard[] = [
  { id: 1, title: "Total Active Assets" },
  { id: 2, title: "Total Idle Inventory" },
  { id: 3, title: "Low Stock Alert" },
  { id: 4, title: "Customers With Active Assets" },
];

export function AssetsStatCards() {
  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      {STAT_CARDS.map((card) => (
        <Card key={card.id} className="flex flex-col min-h-[120px]">
          <CardHeader className="pb-0 pt-1.5 px-3">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 px-3 py-1 flex items-center justify-center text-muted-foreground text-xs">
            {/* Content TBA */}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
