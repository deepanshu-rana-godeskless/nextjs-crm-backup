import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Columns2Icon } from "lucide-react";

interface Props {
    columns: { key: string; label: string }[];
    visibleColumns: string[];
    onToggle: (key: string) => void;
    open: boolean;
    setOpen: (v: boolean) => void;
}

export const ColumnSelector = ({
    columns,
    visibleColumns,
    onToggle,
    open,
    setOpen,
}: Props) => {
    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1">
                    <Columns2Icon className="size-4" /> Columns
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start" className="min-w-[180px]">
                {columns.map((col) => (
                    <DropdownMenuCheckboxItem
                        key={col.key}
                        checked={visibleColumns.includes(col.key)}
                        onCheckedChange={() => onToggle(col.key)}
                        onSelect={(e) => e.preventDefault()}
                    >
                        {col.label}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};