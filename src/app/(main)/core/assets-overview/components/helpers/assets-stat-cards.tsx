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
    <div className="grid grid-cols-2 gap-3 h-full">
      {STAT_CARDS.map((card) => (
        <Card key={card.id} className="flex flex-col">
          <CardHeader className="pb-2 pt-2 px-3">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 px-3 pb-2 flex items-center justify-center text-muted-foreground text-sm">
            {/* Content TBA */}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
