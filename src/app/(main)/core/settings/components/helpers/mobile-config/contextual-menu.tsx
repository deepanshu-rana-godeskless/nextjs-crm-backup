"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import React from "react";
import { AlertCircle, Camera, ClipboardCheck, File, FileText, Flag, GalleryThumbnails, Image, LucideIcon, MapPin, MessageSquare, NotebookText, Paperclip, Video, VideoIcon } from "lucide-react";
import { SECTION_NOTES } from "../../../lib/note";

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
type SectionNote = {
  title?: string;
  points: string[];
};




export default function ContextualMenu({
  contextualMenu,
  addNoteEnabled,
  onContextualChange,
  onAddNoteChange,
}: Props) {
  const isAddNoteEnabled =
    addNoteEnabled.note_by_text ||
    addNoteEnabled.note_by_video ||
    addNoteEnabled.note_by_document ||
    addNoteEnabled.note_by_photo;
  const [cachedAddNoteValues, setCachedAddNoteValues] =
    React.useState(addNoteEnabled);
  React.useEffect(() => {
    if (isAddNoteEnabled) {
      setCachedAddNoteValues(addNoteEnabled);
    }
  }, [isAddNoteEnabled, addNoteEnabled]);



  return (
    <div className="py-6 border-b last:border-b-1 space-y-10">
      {/* ================= CHAT RELATED ================= */}
      <SectionLayout
        title="Chat"
        description="Communication options available while working on a job."
      >
        <SwitchRow
          label="Text Chat"
          icon={MessageSquare}
          description="Enable text-based messaging between technicians and support teams."
          checked={contextualMenu.is_text_chat_enabled}
          onChange={(v) =>
            onContextualChange({
              ...contextualMenu,
              is_text_chat_enabled: v,
            })
          }
        />

        <SwitchRow
          label="Video Chat"
          icon={Video}
          description="Enable real-time video communication for remote assistance."
          checked={contextualMenu.is_video_chat_enabled}
          onChange={(v) =>
            onContextualChange({
              ...contextualMenu,
              is_video_chat_enabled: v,
            })
          }
        />
      </SectionLayout>

      <Separator />

      {/* ================= WORK ORDER ACTIONS ================= */}
      <SectionLayout
        title="Work Order Actions"
        description="Actions technicians can perform during job execution."
      >
        <SwitchRow
          label="Start Travel and End Travel"
          icon={MapPin}
          description="Allow technicians to mark the start and completion of travel to a job site."
          checked={contextualMenu.is_start_end_travel}
          onChange={(v) =>
            onContextualChange({
              ...contextualMenu,
              is_start_end_travel: v,
            })
          }
        />

        <SwitchRow
          label="Start Work and End Work"
          icon={ClipboardCheck}
          description="Allow technicians to mark when work begins and ends on a job."
          checked={contextualMenu.is_start_end_work}
          onChange={(v) =>
            onContextualChange({
              ...contextualMenu,
              is_start_end_work: v,
            })
          }
        />
      </SectionLayout>

      <Separator />

      {/* ================= ADD NOTES RELATED ================= */}
      <SectionLayout
        title="Notes"
        description="Configure how technicians can add notes and attachments."
        sectionKey="notes"

      >
        <SwitchRow
          label="Add Notes By"
          icon={NotebookText}
          description="Choose how technicians can add notes and attachments to jobs."
          checked={isAddNoteEnabled}
          onChange={(enabled) => {
            if (!enabled) {
              onAddNoteChange({
                note_by_text: false,
                note_by_video: false,
                note_by_document: false,
                note_by_photo: false,
                note_by_image: {
                  note_by_camera: false,
                  note_by_attachment: false,
                },
              });
            } else {
              onAddNoteChange(cachedAddNoteValues);
            }
          }}
        />

        {isAddNoteEnabled && (
          <div className="space-y-4 pt-2">
            <SwitchRow
              label="Text"
              icon={FileText}
              description="Add written notes directly to the work order."
              checked={addNoteEnabled.note_by_text}
              onChange={(v) =>
                onAddNoteChange({ ...addNoteEnabled, note_by_text: v })
              }
            />

            <SwitchRow
              label="Photo"
              icon={Image}
              description="Attach images to visually document job details."
              checked={addNoteEnabled.note_by_photo}
              onChange={(enabled) => {
                if (!enabled) {
                  // Turning OFF Photo → everything OFF
                  onAddNoteChange({
                    ...addNoteEnabled,
                    note_by_photo: false,
                    note_by_image: {
                      note_by_camera: false,
                      note_by_attachment: false,
                    },
                  });
                } else {
                  // Turning ON Photo → Camera ON by default, Gallery OFF
                  onAddNoteChange({
                    ...addNoteEnabled,
                    note_by_photo: true,
                    note_by_image: {
                      note_by_camera: true,
                      note_by_attachment: false,
                    },
                  });
                }
              }}
            />

            {addNoteEnabled.note_by_photo && (
              <div className="ml-6 pl-4 border-l-2 space-y-4">
                <SwitchRow
                  label="Camera"
                  icon={Camera}
                  description="Capture photos directly using the device camera."
                  checked={addNoteEnabled.note_by_image.note_by_camera}
                  onChange={(v) => {
                    const newCamera = v;
                    const gallery = addNoteEnabled.note_by_image.note_by_attachment;

                    // If both OFF → Photo OFF
                    const shouldPhotoBeOn = newCamera || gallery;

                    onAddNoteChange({
                      ...addNoteEnabled,
                      note_by_photo: shouldPhotoBeOn,
                      note_by_image: {
                        ...addNoteEnabled.note_by_image,
                        note_by_camera: newCamera,
                      },
                    });
                  }}

                />

                <SwitchRow
                  label="Gallery"
                  icon={GalleryThumbnails}
                  description="Select and upload images from your device's Photo gallery"
                  checked={addNoteEnabled.note_by_image.note_by_attachment}
                  onChange={(v) => {
                    const newGallery = v;
                    const camera = addNoteEnabled.note_by_image.note_by_camera;

                    // If both OFF → Photo OFF
                    const shouldPhotoBeOn = camera || newGallery;

                    onAddNoteChange({
                      ...addNoteEnabled,
                      note_by_photo: shouldPhotoBeOn,
                      note_by_image: {
                        ...addNoteEnabled.note_by_image,
                        note_by_attachment: newGallery,
                      },
                    });
                  }}

                />
              </div>
            )}
            <SwitchRow
              label="Video"
              icon={VideoIcon}
              description="Attach recorded video notes for better issue explanation."
              checked={addNoteEnabled.note_by_video}
              onChange={(v) =>
                onAddNoteChange({ ...addNoteEnabled, note_by_video: v })
              }
            />

            <SwitchRow
              label="Document"
              icon={Paperclip}
              description="Upload documents such as reports, PDFs, or manuals."
              checked={addNoteEnabled.note_by_document}
              onChange={(v) =>
                onAddNoteChange({ ...addNoteEnabled, note_by_document: v })
              }
            />




          </div>
        )}
      </SectionLayout>
    </div>
  );



}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div>
        <h4 className="text-sm font-semibold">{title}</h4>
        <p className="text-sm text-muted-foreground mt-1">
          {description}
        </p>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function SectionLayout({
  title,
  description,
  children,
  sectionKey,

}: {
  title: string;
  description: string;
  children: React.ReactNode;
  sectionKey?: keyof typeof SECTION_NOTES;

}) {
  const note = SECTION_NOTES[sectionKey ?? 0];
  return (
    <div className="grid md:grid-cols-[1fr_1px_2fr] gap-10">
      {/* LEFT */}
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {description}
        </p>
        {/* Here in want dynamic description like for Notes different and for Post Job Diffent and For Travel scne different */}

        {note && (
          <div className="mt-6 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800">
            <div className="text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
              <p className="font-medium mb-2">Note:</p>

              <ol className="list-decimal list-inside space-y-1 pl-1">
                {note.points.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ol>
            </div>
          </div>
        )}


      </div>


      {/* DIVIDER */}
      <div className="hidden md:block translate-x-2" />
      {/* <div className="hidden md:block bg-border ml-2" /> */}

      {/* RIGHT */}
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}


/* =====================
   SINGLE SWITCH ROW
   ===================== */
function SwitchRow({
  label,
  checked,
  description,
  onChange,
  icon: Icon,
}: {
  label: string;
  checked: boolean;
  description?: string;
  onChange: (v: boolean) => void;
  icon?: LucideIcon; // ✅ optional
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      {/* LEFT: icon + text */}
      <div className="flex gap-3 items-start">
        {/* ICON */}
        {Icon && (
          <Icon className="h-4 w-4 mt-1 text-primary  shrink-0" />
        )}

        {/* LABEL + DESCRIPTION */}
        <div className="flex flex-col gap-1 items-start">
          <Label>
            <span className="text-sm font-medium">{label}</span>
          </Label>

          {description && (
            <p className="text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>

      {/* RIGHT: switch */}
      <Switch
        checked={checked}
        onCheckedChange={(v) => onChange(!!v)}
      />
    </div>
  );
}
