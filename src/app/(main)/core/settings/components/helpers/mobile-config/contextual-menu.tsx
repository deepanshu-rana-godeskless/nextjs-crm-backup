"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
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
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Contextual Menu</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* =====================
            CHAT & ACTIONS
           ===================== */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <SwitchCell
            label="Text Chat"
            checked={contextualMenu.is_text_chat_enabled}
            onChange={(v) =>
              onContextualChange({
                ...contextualMenu,
                is_text_chat_enabled: v,
              })
            }
          />

          <SwitchCell
            label="Video Chat"
            checked={contextualMenu.is_video_chat_enabled}
            onChange={(v) =>
              onContextualChange({
                ...contextualMenu,
                is_video_chat_enabled: v,
              })
            }
          />

          <SwitchCell
            label="Start Travel"
            checked={contextualMenu.is_start_end_travel}
            onChange={(v) =>
              onContextualChange({
                ...contextualMenu,
                is_start_end_travel: v,
              })
            }
          />

          <SwitchCell
            label="End Travel"
            checked={contextualMenu.is_start_end_work}
            onChange={(v) =>
              onContextualChange({
                ...contextualMenu,
                is_start_end_work: v,
              })
            }
          />
        </div>

        <Separator />

        {/* =====================
            ADD NOTES BY
           ===================== */}
        <div className="space-y-4">
          <Label className="text-sm font-semibold">Add Notes By</Label>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <SwitchCell
              label="Text"
              checked={addNoteEnabled.note_by_text}
              onChange={(v) =>
                onAddNoteChange({
                  ...addNoteEnabled,
                  note_by_text: v,
                })
              }
            />

            <SwitchCell
              label="Video"
              checked={addNoteEnabled.note_by_video}
              onChange={(v) =>
                onAddNoteChange({
                  ...addNoteEnabled,
                  note_by_video: v,
                })
              }
            />

            <SwitchCell
              label="Image"
              checked={addNoteEnabled.note_by_photo}
              onChange={(v) =>
                onAddNoteChange({
                  ...addNoteEnabled,
                  note_by_photo: v,
                })
              }
            />

            <SwitchCell
              label="Document"
              checked={addNoteEnabled.note_by_document}
              onChange={(v) =>
                onAddNoteChange({
                  ...addNoteEnabled,
                  note_by_document: v,
                })
              }
            />
          </div>

          {/* =====================
              IMAGE CHILD OPTIONS
             ===================== */}
          {addNoteEnabled.note_by_photo && (
            <div className="mt-4 ml-4 grid grid-cols-2 gap-x-6 gap-y-4 border-l pl-4">
              <SwitchCell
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

              <SwitchCell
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

/* =====================
   2-COLUMN SWITCH CELL
   ===================== */
function SwitchCell({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Label className="text-sm">{label}</Label>
      <Switch checked={checked} onCheckedChange={(v) => onChange(!!v)} />
    </div>
  );
}
