"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { Link } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type Task = {
    id: number;
    name: string;
};

interface Props {
    open: boolean;
    onClose: () => void;
    tasks: Task[]; // excluded_tasks
    onSave: (taskIds: number[]) => void;
    loading?: boolean;
}

export function LinkServiceTasksModal({
    open,
    onClose,
    tasks,
    onSave,
    loading,
}: Props) {
    const [selected, setSelected] = useState<number[]>([]);

    useEffect(() => {
        if (open) setSelected([]);
    }, [open]);

    const toggle = (id: number) => {
        setSelected((prev) =>
            prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [...prev, id]
        );
    };
    const NAME_LIMIT = 80;

    const truncateText = (text: string) =>
        text.length > NAME_LIMIT ? text.slice(0, NAME_LIMIT) + "…" : text;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden max-h-[85vh] flex flex-col">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <Link />
                            <span className="text-base sm:text-lg font-semibold">
                                Link Service Tasks
                            </span>
                        </div>
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onClose}
                    >
                        ✕
                    </Button>
                </DialogHeader>

                {/* BODY */}
                <div className="p-6 overflow-y-auto flex-1">
                    {tasks.length > 0 ? (
                        <div className="rounded-lg border">
                            <table className="w-full border-collapse">
                                <thead className="border-b bg-muted">
                                    <tr>
                                        <th className="p-3 text-left w-20">Sr.No</th>
                                        <th className="p-3 text-left">Name</th>
                                        <th className="p-3 text-center w-24">Link</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {tasks.map((task, index) => (
                                        <tr key={task.id} className="border-b">
                                            <td className="p-3">{index + 1}</td>
                                            <td className="p-3">
                                                {task.name.length <= NAME_LIMIT ? (
                                                    <span>{task.name}</span>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <span className="break-words">
                                                            {truncateText(task.name)}
                                                        </span>

                                                        <Popover>
                                                            <PopoverTrigger>
                                                                <Button
                                                                    variant="link"
                                                                    size="sm"
                                                                    className="px-0 h-auto text-blue-600"
                                                                    type="button"
                                                                >
                                                                    More
                                                                </Button>
                                                            </PopoverTrigger>

                                                            <PopoverContent
                                                                side="right"
                                                                align="start"
                                                                className="max-w-sm break-words"
                                                            >
                                                                {task.name}
                                                            </PopoverContent>
                                                        </Popover>
                                                    </div>
                                                )}
                                            </td>

                                            <td className="p-3 text-center">
                                                <Checkbox
                                                    checked={selected.includes(task.id)}
                                                    onCheckedChange={() => toggle(task.id)}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="rounded-lg border p-6 text-center text-muted-foreground">
                            All service tasks are already linked
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-2 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        disabled={selected.length === 0 || loading}
                        onClick={() => onSave(selected)}
                    >
                        {loading ? "Saving..." : "Save"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
