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
// import JoditEditor from "jodit-react"; // COMMENTED OUT
import { DefaultEula } from "../../../services";
import { Textarea } from "@/components/ui/textarea";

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
    // const editorRef = useRef(null); // COMMENTED OUT
    const [version, setVersion] = useState("");
    const [description, setDescription] = useState<string>("");
    // const [isRawMode, setIsRawMode] = useState(false); // COMMENTED OUT

    /* COMMENTED OUT 
    const config = useMemo(() => ({
        readonly: false,
        placeholder: 'Enter license data here...',
        height: 425,
        zIndex: 9999,      
        useBoundary: 'window', 
        inline: false,         
        minHeight: 425,       
        maxHeight: 425,       
        toolbarSticky: true,
        theme: "default",
        showStatusbar: false,
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false,
        toolbarAdaptive: false, 
        buttons: [
            'bold', 'italic', 'underline', 'strikethrough',
            'superscript', 'subscript', '|',
            'font', 'fontsize', 'brush', '|',
            'eraser', 'ul', 'ol', '|',
            'align', '|',
            'link', 'source', 'quote',
        ],
        removeButtons: ['image', 'video', 'file', 'table'],
        askBeforePasteHTML: false,
        askBeforePasteFromWord: false,
    }), []);
    */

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

                        {/* COMMENTED OUT Jodit functionality */}
                        {/* {isRawMode ? ( */}
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="min-h-[400px] font-mono text-xs leading-normal"
                                placeholder="Paste your HTML here..."
                            />
                        {/* ) : (
                            <div className="border rounded-md overflow-hidden">
                                <JoditEditor
                                    ref={editorRef}
                                    value={description}
                                    config={config}
                                    onChange={(newContent) => setDescription(newContent)}
                                />
                            </div>
                        )} */}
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