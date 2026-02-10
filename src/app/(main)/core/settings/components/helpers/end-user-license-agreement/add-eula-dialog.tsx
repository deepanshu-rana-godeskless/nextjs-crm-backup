"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { SlateEditor } from "@/components/editors";
import { DefaultEula } from "../../../services";

interface Props {
    open: boolean;
    onClose: () => void;
    onSaveDraft: (data: { version: string; description: string | null }) => void;
    onSavePublish: (data: { version: string; description: string | null }) => void;
    loading?: boolean;
    token: string;
}

export function AddEulaDialog({
    open,
    onClose,
    onSaveDraft,
    onSavePublish,
    loading,
    token
}: Props) {
    const [version, setVersion] = useState("");
    const [description, setDescription] = useState("");
    // const editorRef = useRef(null); // COMMENTED OUT
    // const [isRawMode, setIsRawMode] = useState(false); // COMMENTED OUT

    useEffect(() => {
        if (!open) {
            setVersion("");
            setDescription("");
        }
    }, [open]);

    const handleDefault = async () => {
        try {
            const res = await DefaultEula(token);
            const fullHTML = res.data?.[0]?.default_user_agreement_data;
            if (!fullHTML) return;
            const match = fullHTML.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            setDescription(match ? match[1] : fullHTML);
        } catch (err) {
            console.error("Failed to load default agreement");
        }
    };

    const handleReset = () => {
        setVersion("");
        setDescription("");
    };
    const isContentValid = (html: string) => {
        if (!html) return false;
        const plainText = html.replace(/<[^>]*>?/gm, '').replace(/&nbsp;/g, '').trim();
        return plainText.length > 0;
    };
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[80vw] max-w-[80vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[90vh] pb-0 [&>button]:hidden flex flex-col">
                <DialogHeader>
                    <div className="flex justify-between items-center pr-0">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Add End User Licence Agreement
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

                <div className="p-2 space-y-6 overflow-y-visible bg-white flex-1">
                    {/* License Version - Editable */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-600">License Version <span className="text-red-500">*</span></label>
                        <Input
                            value={version}
                            onChange={(e) => setVersion(e.target.value)}
                            required
                            placeholder="Enter license version"
                            className="g-muted"
                        />
                    </div>

                    {/* License Text Editor */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-600">License Text <span className="text-red-500">*</span></label>
                        <SlateEditor
                            value={description}
                            onChange={setDescription}
                            placeholder="Enter license data here..."
                            height="425px"
                        />
                    </div>
                </div>

                {/* FOOTER - Same Button Scenario as Update Screen */}
                <div className="flex justify-end gap-3 px-8 py-2 bg-white border-slate-100">
                    <Button
                        variant="outline"
                        disabled={loading}
                        onClick={handleDefault}
                    >
                        Default
                    </Button>
                    <Button
                        variant="default"
                        // Disable if version is empty OR description is empty/whitespace
                        disabled={!version?.trim() || !isContentValid(description) || loading}
                        onClick={() => onSaveDraft({ version, description: wrapWithHTML(description) })}
                    >
                        Draft
                    </Button>

                    <Button
                        variant="default"
                        disabled={!version?.trim() || !isContentValid(description) || loading}
                        onClick={() => onSavePublish({ version, description: wrapWithHTML(description) })}
                    >
                        {loading ? "Saving..." : "Publish"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="px-6 h-10 border-slate-200 text-slate-600"
                        disabled={loading}
                    >
                        Close
                    </Button>
                    <Button
                        variant="destructive"
                        className="px-6 h-10"
                        disabled={loading}
                        onClick={handleReset}
                    >
                        Reset
                    </Button>
                </div>
            </DialogContent>
        </Dialog >
    );

    function wrapWithHTML(bodyContent: string): string {
        if (bodyContent.includes("<html") || bodyContent.includes("<body")) return bodyContent;
        return `<!DOCTYPE html>
<html lang="en">
  <head><title>EULA AGREEMENT</title></head>
  <body style="padding: 35px; border: 1px solid; margin: 15px; padding-top: 0;">
    ${bodyContent}
  </body>
</html>`.trim();
    }
}