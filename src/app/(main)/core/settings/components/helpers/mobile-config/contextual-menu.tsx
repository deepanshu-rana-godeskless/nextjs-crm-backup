"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import React from "react";
import { Camera, ClipboardCheck, File, FileText, Flag, GalleryThumbnails, Image, LucideIcon, MapPin, MessageSquare, NotebookText, Paperclip, Video, VideoIcon } from "lucide-react";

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
    // <div className="py-6 border-b last:border-b-0">
    //   <div className="flex flex-col md:flex-row md:items-start gap-6">
    //     {/* ================= LEFT COLUMN ================= */}
    //     <div className="flex-shrink-0 md:w-1/3">
    //       <h3 className="text-base font-semibold mb-2">Contextual Menu</h3>
    //       <p className="text-sm text-muted-foreground">
    //         Configure actions and tools available to technicians while working on a job.
    //       </p>
    //     </div>

    //     {/* ================= RIGHT COLUMN ================= */}
    //     <div className="flex-1 md:border-l md:pl-6 space-y-8">
    //       {/* ================= CHAT RELATED ================= */}
    //       <Section
    //         title="Chat Related"
    //         description="Communication options available during the job."
    //       >
    //         <SwitchRow
    //           label="Text Chat"
    //           checked={contextualMenu.is_text_chat_enabled}
    //           onChange={(v) =>
    //             onContextualChange({
    //               ...contextualMenu,
    //               is_text_chat_enabled: v,
    //             })
    //           }
    //         />

    //         <SwitchRow
    //           label="Video Chat"
    //           checked={contextualMenu.is_video_chat_enabled}
    //           onChange={(v) =>
    //             onContextualChange({
    //               ...contextualMenu,
    //               is_video_chat_enabled: v,
    //             })
    //           }
    //         />
    //       </Section>

    //       <Separator />

    //       {/* ================= WORK ORDER ACTIONS ================= */}
    //       <Section
    //         title="Work Order Actions"
    //         description="Actions technicians can perform while working on a job."
    //       >
    //         <SwitchRow
    //           label="Start Travel"
    //           checked={contextualMenu.is_start_end_travel}
    //           onChange={(v) =>
    //             onContextualChange({
    //               ...contextualMenu,
    //               is_start_end_travel: v,
    //             })
    //           }
    //         />

    //         <SwitchRow
    //           label="End Travel"
    //           checked={contextualMenu.is_start_end_work}
    //           onChange={(v) =>
    //             onContextualChange({
    //               ...contextualMenu,
    //               is_start_end_work: v,
    //             })
    //           }
    //         />
    //       </Section>

    //       <Separator />

    //       {/* ================= ADD NOTES ================= */}
    //       <Section
    //         title="Add Notes"
    //         description="Configure how technicians can attach notes to a job."
    //       >
    //         <SwitchRow
    //           label="Add Notes By"
    //           checked={isAddNoteEnabled}
    //           onChange={(enabled) => {
    //             if (!enabled) {
    //               onAddNoteChange({
    //                 note_by_text: false,
    //                 note_by_video: false,
    //                 note_by_document: false,
    //                 note_by_photo: false,
    //                 note_by_image: {
    //                   note_by_camera: false,
    //                   note_by_attachment: false,
    //                 },
    //               });
    //             } else {
    //               onAddNoteChange(cachedAddNoteValues);
    //             }
    //           }}
    //         />

    //         {isAddNoteEnabled && (
    //           <div className="space-y-4 pt-2">
    //             <SwitchRow
    //               label="Text"
    //               checked={addNoteEnabled.note_by_text}
    //               onChange={(v) =>
    //                 onAddNoteChange({ ...addNoteEnabled, note_by_text: v })
    //               }
    //             />

    //             <SwitchRow
    //               label="Video"
    //               checked={addNoteEnabled.note_by_video}
    //               onChange={(v) =>
    //                 onAddNoteChange({ ...addNoteEnabled, note_by_video: v })
    //               }
    //             />

    //             <SwitchRow
    //               label="Document"
    //               checked={addNoteEnabled.note_by_document}
    //               onChange={(v) =>
    //                 onAddNoteChange({ ...addNoteEnabled, note_by_document: v })
    //               }
    //             />

    //             <SwitchRow
    //               label="Image"
    //               checked={addNoteEnabled.note_by_photo}
    //               onChange={(v) =>
    //                 onAddNoteChange({ ...addNoteEnabled, note_by_photo: v })
    //               }
    //             />

    //             {addNoteEnabled.note_by_photo && (
    //               <div className="ml-6 pl-4 border-l space-y-4">
    //                 <SwitchRow
    //                   label="Camera"
    //                   checked={addNoteEnabled.note_by_image.note_by_camera}
    //                   onChange={(v) =>
    //                     onAddNoteChange({
    //                       ...addNoteEnabled,
    //                       note_by_image: {
    //                         ...addNoteEnabled.note_by_image,
    //                         note_by_camera: v,
    //                       },
    //                     })
    //                   }
    //                 />

    //                 <SwitchRow
    //                   label="Attachment"
    //                   checked={addNoteEnabled.note_by_image.note_by_attachment}
    //                   onChange={(v) =>
    //                     onAddNoteChange({
    //                       ...addNoteEnabled,
    //                       note_by_image: {
    //                         ...addNoteEnabled.note_by_image,
    //                         note_by_attachment: v,
    //                       },
    //                     })
    //                   }
    //                 />
    //               </div>
    //             )}
    //           </div>
    //         )}
    //       </Section>
    //     </div>

    //   </div>
    // </div>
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
              onChange={(v) =>
                onAddNoteChange({ ...addNoteEnabled, note_by_photo: v })
              }
            />
            {addNoteEnabled.note_by_photo && (
              <div className="ml-6 pl-4 border-l-2 space-y-4">
                <SwitchRow
                  label="Camera"
                  icon={Camera}
                  description="Capture photos directly using the device camera."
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

                <SwitchRow
                  label="Gallery"
                  icon={GalleryThumbnails}
                  description="Select and upload images from your device's Photo gallery"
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
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid md:grid-cols-[1fr_1px_2fr] gap-10">
      {/* LEFT */}
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {description}
        </p>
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
          <Icon className="h-4 w-4 mt-1 text-muted-foreground shrink-0" />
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
