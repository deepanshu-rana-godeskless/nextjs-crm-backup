type SectionNote = {
    title?: string;
    points: string[];
};

export const SECTION_NOTES: Record<string, SectionNote> = {
    notes: {
        points: [
            "Enabled note options control how technicians can add information to a job, including text, photos, videos, and files.",
            "Photo notes support two actions: capturing images using the device camera or uploading existing images from the gallery, based on configuration.",
            "Camera, gallery, video, and document options require the necessary device permissions to be allowed for uploading or capturing notes.",
            "If a note option is disabled, technicians will not be able to capture or upload that type of content while working on a job.",
            "Changes to note and attachment settings apply only to jobs created after the configuration is saved.",
        ],

    },

    postJob: {
        points: [
            "The selected post-job action defines how a job is completed and closed.",
            "Only one post-job action can be active at a time.",
            "Changes affect jobs completed after saving the configuration.",
        ],
    },

    addOn: {
        points: [
            "Calendar Sync enables job schedules from TrackHelp Pro to sync with external calendar services after user authorization.",
            "Gmail and Outlook sync options control whether job events are added or updated in the respective calendars, and disabling them stops future updates.",
            "When the End User License Agreement is enabled, users must accept the license terms in the GoDeskless CRM before accessing features.",
        ],
    },

    communication: {
        points: [
            "If the preferred communication channel is not selected, notifications follow the ticket’s origin.",
            "Communication channel changes apply only to new tickets created after saving.",
            "Dispatchers can override the communication channel preference on individual tickets.",
        ],
    },
};