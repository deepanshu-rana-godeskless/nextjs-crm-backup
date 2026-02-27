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

type Task = {
    id: number;
    form_name: string;
    form_link: string;
};

interface Props {
    open: boolean;
    onClose: () => void;
    tasks: Task[]; // excluded_tasks
    onSave: (taskIds: number[]) => void;
    loading?: boolean;
}

export function LinkChecklistModal({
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

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent
                className="
    w-[95vw]
    sm:w-[90vw]
    lg:max-w-4xl
    max-h-[80vh]
    p-0
    overflow-hidden
    flex flex-col
    [&>button]:hidden
  "
            >

                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <Link />
                            <span className="text-base sm:text-lg font-semibold">
                                Link Checklists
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
                <div className="flex-1 overflow-y-auto p-6">
                    {tasks.length > 0 ? (
                        <div className="rounded-lg border overflow-x-auto p-3">
                            <table className="w-full min-w-[700px] border-collapse">
                                <thead className=" top-0 z-10 bg-muted border-b">
                                    <tr>
                                        <th className="p-3 text-left w-16">Sr.No</th>
                                        <th className="p-3 text-left">Name</th>
                                        <th className="p-3 text-left">Preview</th>
                                        <th className="p-3 text-center w-16">Link</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {tasks.map((task, index) => (
                                        <tr key={task.id} className="border-b">
                                            <td className="p-3">{index + 1}</td>
                                            <td className="p-3 break-words max-w-[200px]">
                                                {task.form_name}</td>
                                            <td className="p-3">
                                                <span className="text-sm">
                                                    <a
                                                        href={task.form_link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 underline italic hover:text-blue-800 whitespace-nowrap cursor-pointer"
                                                    >
                                                        Click here
                                                    </a>
                                                </span>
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
        </Dialog >
    );
}
