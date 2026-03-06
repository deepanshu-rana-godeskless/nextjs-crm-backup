"use client"

import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"

export type FilterItem = {
    type: "group" | "skill" | "status"
    label: string
    value: string
}

type Props = {
    items: FilterItem[]
    onRemove: (item: FilterItem) => void
    onClear: () => void
}

export function SelectedFiltersSummary({ items, onRemove, onClear }: Props) {
    if (!items.length) return null

    return (
        <div className="flex items-center gap-2 px-6 py-2 border-b bg-background/60 backdrop-blur-sm">
            <span className="text-xs text-muted-foreground mr-2 whitespace-nowrap">
                Filters:
            </span>

            <div className="flex flex-wrap gap-2">
                {items.map((item, i) => (
                    <Badge
                        key={`${item.type}-${item.value}`}
                        variant="secondary"
                        className="flex items-center gap-1 px-2 py-1"
                    >
                        <span className="text-muted-foreground">{item.label}:</span>
                        <span className="capitalize">{item.value}</span>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation()
                                onRemove(item)
                            }}
                            className="ml-1 hover:text-red-500"
                        >
                            <X className="ml-1 p-[2px] rounded hover:bg-muted" />
                        </button>
                    </Badge>
                ))}
            </div>
        </div>
    )
}