"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useMemo, useRef, useState } from "react";
import JoditEditor from "jodit-react"; // Import integrated
import { DefaultEula } from "../../../services";
import { Textarea } from "@/components/ui/textarea";
import { Code2, Eye } from "lucide-react"; // Nice icons for toggling

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
    initialData?: {
        version?: string;
        description?: string | null;
    };
    onSaveDraft: (data: { version: string; description: string | null }) => void;
    onSavePublish: (data: { version: string; description: string | null }) => void;
    token: string;
}

export function UpdateEulaDialog({
    open,
    onClose,
    loading,
    initialData,
    onSaveDraft,
    onSavePublish,
    token
}: Props) {
    const editorRef = useRef(null);
    const [version, setVersion] = useState("");
    const [description, setDescription] = useState<string>("");
    const [isRawMode, setIsRawMode] = useState(false); // 🔹 State for toggling

    // Jodit Config
    const config = useMemo(() => ({
        readonly: false,
        placeholder: 'Enter license data here...',
        // 🔹 Fixed Height Settings
        height: 425,
        zIndex: 9999,      // Ensures dropdowns are above the dialog
        useBoundary: 'window', // Helps with positioning logic

        // This forces the dropdown to render inside the editor's container 
        // rather than the document body
        inline: false,         // Sets the fixed height in pixels
        minHeight: 425,       // Prevents shrinking
        maxHeight: 425,       // Prevents growing (adds internal scrollbar)
        toolbarSticky: true,
        theme: "default",

        // 🔹 Removes the entire bottom bar (including Powered by Jodit)
        showStatusbar: false,

        // 🔹 Specific counters and info removal
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false,
        toolbarAdaptive: false, // 🔹 Changed to true for mobile to collapse buttons into a '...' menu if screen is too narrow
        // 🔹 Your specific button configuration
        buttons: [
            'bold', 'italic', 'underline', 'strikethrough',
            'superscript', 'subscript', '|',
            'font', 'fontsize', 'brush', '|',
            'eraser', 'ul', 'ol', '|',
            'align', '|',
            'link', 'source', 'quote',
        ],
        removeButtons: ['image', 'video', 'file', 'table'],

        // 🔹 UI and Paste settings
        askBeforePasteHTML: false,
        askBeforePasteFromWord: false,
    }), []);

    const handleDefault = async () => {
        try {
            const res = await DefaultEula(token);
            const fullHTML = res.data?.[0]?.default_user_agreement_data;
            if (!fullHTML) return;
            setDescription(extractBodyHTML(fullHTML));
        } catch (err) {
            console.error("Failed to load default agreement");
        }
    };

    useEffect(() => {
        if (open) {
            setVersion(initialData?.version ?? "");
            const rawHTML = initialData?.description ?? "";
            setDescription(extractBodyHTML(rawHTML));
        }
    }, [open, initialData]);
    const isContentValid = (html: string) => {
        if (!html) return false;
        // Remove HTML tags and check if visible text exists
        const plainText = html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, '').trim();
        return plainText.length > 0;
    };
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[80vw] max-w-[80vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[90vh] pb-0 overflow-hidden [&>button]:hidden">
                <DialogHeader>
                    <div className="flex justify-between items-center pr-0">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Update License Agreement
                        </DialogTitle>
                    </div>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onClose}
                        disabled={loading}
                    >
                        ✕
                    </Button>
                </DialogHeader>

                <div className="space-y-4 p-0 overflow-y-auto">
                    <div>
                        <label className="text-sm font-medium mb-2 ">License Version</label>
                        <Input value={version} disabled className="bg-muted" />
                    </div>

                    <div>
                        <label className="text-sm font-medium mb-2 block">License Text<span className="text-red-500"> *</span></label>

                        {isRawMode ? (
                            /* 🔹 Raw HTML Editor */
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="min-h-[400px] font-mono text-xs leading-normal"
                                placeholder="Paste your HTML here..."
                            />
                        ) : (
                            /* 🔹 Visual Rich Text Editor */
                            <div className="border rounded-md overflow-hidden">
                                <JoditEditor
                                    ref={editorRef}
                                    value={description}
                                    config={config}
                                    onChange={(newContent) => setDescription(newContent)}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-between px-6 py-4">
                    <div className="flex gap-2">

                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" disabled={loading} onClick={handleDefault}>
                            Default
                        </Button>
                        <Button
                            disabled={!version?.trim() || !isContentValid(description) || loading}
                            onClick={() => onSaveDraft({ version, description: wrapWithHTML(description) })}
                        >
                            Draft
                        </Button>

                        <Button
                            disabled={!version?.trim() || !isContentValid(description) || loading}
                            onClick={() => onSavePublish({ version, description: wrapWithHTML(description) })}
                        >
                            {loading ? "Saving..." : "Publish"}
                        </Button>

                        <Button variant="outline" onClick={onClose} disabled={loading}>
                            Close
                        </Button>
                        <Button
                            variant="destructive"
                            className="px-6 h-10"
                            disabled={loading}
                            onClick={() => setDescription("")}
                        >
                            Reset
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );

    function extractBodyHTML(html: string): string {
        const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        return match ? match[1] : html;
    }

    function wrapWithHTML(bodyContent: string): string {
        return `<!DOCTYPE html>
<html lang="en">
  <head><title>EULA AGREEMENT</title></head>
  <body style="padding: 35px; border: 1px solid; margin: 15px; padding-top: 0;">
    ${bodyContent}
  </body>
</html>`.trim();
    }
}