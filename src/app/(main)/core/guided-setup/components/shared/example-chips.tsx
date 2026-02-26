"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ExampleChipsProps {
  items: string[];
  label?: string;
  className?: string;
  removable?: boolean;
  onRemove?: (item: string) => void;
}

export function ExampleChips({ items, label, className, removable = false, onRemove }: ExampleChipsProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <Badge
            key={item}
            variant="secondary"
            className="text-xs font-normal px-3 py-1 rounded-full cursor-default"
          >
            {item}
            {removable && onRemove && (
              <X
                className="ml-1.5 h-3 w-3 cursor-pointer hover:text-destructive transition-colors"
                onClick={() => onRemove(item)}
              />
            )}
          </Badge>
        ))}
      </div>
    </div>
  );
}
