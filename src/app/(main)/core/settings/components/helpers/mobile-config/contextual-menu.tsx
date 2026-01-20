"use client";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type Props = {
    contextualMenu: {
        is_text_chat_enabled: boolean;
        is_video_chat_enabled: boolean;
        is_start_end_travel: boolean;
        is_start_end_work: boolean;
        is_signature: boolean;
    };

    addNoteEnabled: {
        note_by_text: boolean;
        note_by_video: boolean;
        note_by_document: boolean;
        note_by_photo: boolean;
        note_by_image: {
            note_by_camera: boolean;
            note_by_attachment: boolean;
        };
    };

    onContextualChange: (v: Props["contextualMenu"]) => void;
    onAddNoteChange: (v: Props["addNoteEnabled"]) => void;
};

export default function ContextualMenu({
    contextualMenu,
    addNoteEnabled,
    onContextualChange,
    onAddNoteChange,
}: Props) {
    console.log("contextualMenucontextualMenucontextualMenucontextualMenu", contextualMenu)
    return (
        <Card>
            <CardHeader>
                <CardTitle>Contextual Menu</CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Chat & Actions */}
                <div className="grid grid-cols-2 gap-4">
                    <CheckboxItem
                        label="Text Chat"
                        checked={contextualMenu.is_text_chat_enabled}
                        onChange={(v) =>
                            onContextualChange({
                                ...contextualMenu,
                                is_text_chat_enabled: v,
                            })
                        }
                    />

                    <CheckboxItem
                        label="Video Chat"
                        checked={contextualMenu.is_video_chat_enabled}
                        onChange={(v) =>
                            onContextualChange({
                                ...contextualMenu,
                                is_video_chat_enabled: v,
                            })
                        }
                    />

                    <CheckboxItem
                        label="Start / End Travel"
                        checked={contextualMenu.is_start_end_travel}
                        onChange={(v) =>
                            onContextualChange({
                                ...contextualMenu,
                                is_start_end_travel: v,
                            })
                        }
                    />

                    <CheckboxItem
                        label="Start / End Work"
                        checked={contextualMenu.is_start_end_work}
                        onChange={(v) =>
                            onContextualChange({
                                ...contextualMenu,
                                is_start_end_work: v,
                            })
                        }
                    />

                    {/* <CheckboxItem
                        label="Note as Signature"
                        checked={contextualMenu.is_signature}
                        onChange={(v) =>
                            onContextualChange({
                                ...contextualMenu,
                                is_signature: v,
                            })
                        }
                    /> */}
                </div>

                <Separator />

                {/* Add Notes By */}
                <div className="space-y-4">
                    <Label className="text-sm font-semibold">Add Notes By</Label>

                    <div className="grid grid-cols-2 gap-4">
                        <CheckboxItem
                            label="Text"
                            checked={addNoteEnabled.note_by_text}
                            onChange={(v) =>
                                onAddNoteChange({
                                    ...addNoteEnabled,
                                    note_by_text: v,
                                })
                            }
                        />

                        <CheckboxItem
                            label="Video"
                            checked={addNoteEnabled.note_by_video}
                            onChange={(v) =>
                                onAddNoteChange({
                                    ...addNoteEnabled,
                                    note_by_video: v,
                                })
                            }
                        />

                        <CheckboxItem
                            label="Document"
                            checked={addNoteEnabled.note_by_document}
                            onChange={(v) =>
                                onAddNoteChange({
                                    ...addNoteEnabled,
                                    note_by_document: v,
                                })
                            }
                        />

                        {/* Photo (Parent) */}
                        <CheckboxItem
                            label="Image"
                            checked={addNoteEnabled.note_by_photo}
                            onChange={(v) =>
                                onAddNoteChange({
                                    ...addNoteEnabled,
                                    note_by_photo: v,
                                })
                            }
                        />
                    </div>

                    {/* Image Children */}
                    {addNoteEnabled.note_by_photo && (
                        <div className="ml-6 grid grid-cols-2 gap-4">
                            <CheckboxItem
                                label="Camera"
                                checked={addNoteEnabled.note_by_image.note_by_camera}
                                onChange={(v) =>
                                    onAddNoteChange({
                                        ...addNoteEnabled,
                                        note_by_image: {
                                            ...addNoteEnabled.note_by_image,
                                            note_by_camera: v,
                                        },
                                    })
                                }
                            />

                            <CheckboxItem
                                label="Attachment"
                                checked={addNoteEnabled.note_by_image.note_by_attachment}
                                onChange={(v) =>
                                    onAddNoteChange({
                                        ...addNoteEnabled,
                                        note_by_image: {
                                            ...addNoteEnabled.note_by_image,
                                            note_by_attachment: v,
                                        },
                                    })
                                }
                            />
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

/* 🔹 Small reusable checkbox row */
function CheckboxItem({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (v: boolean) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <Checkbox
                checked={checked}
                onCheckedChange={(v) => onChange(!!v)}
            />
            <Label>{label}</Label>
        </div>
    );
}
