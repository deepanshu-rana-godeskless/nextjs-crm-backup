"use client";

import { useEffect, useState } from "react";
import { Upload, X, Image, FileText, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { PdfWhiteLabeling } from "../../../types/white-label";
import LogoUploader from "./logo-uploader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PDFExportProps {
    pdfDetails: any;
    imagesSaving?: boolean;
    onSave: (Object: PdfWhiteLabeling) => void;
}

export default function PDFExport({
    pdfDetails,
    imagesSaving = false,
    onSave
}: PDFExportProps) {
    const [dragOver, setDragOver] = useState(false);
    const initialPdfWhiteLabeling: PdfWhiteLabeling = {
        pdf_cover_image: { url: '', file: null },
        checklist_scr_border_color: '#000000',
        checklist_scr_border_width: 4
    };
    const [pdfWhiteLabeling, setPdfWhiteLabeling] = useState<PdfWhiteLabeling>(initialPdfWhiteLabeling);
    const [hasChanges, setHasChanges] = useState(false);

    // const handleFile = (file: File) => {
    //     const url = URL.createObjectURL(file);
    //     onCoverPageChange(url);
    // };

    useEffect(() => {
        setPdfWhiteLabeling(() => ({
            pdf_cover_image: { url: '', file: null },
            checklist_scr_border_color: pdfDetails.checklist_scr_border_color,
            checklist_scr_border_width: pdfDetails.checklist_scr_border_width
        }))
    }, [pdfDetails]);

    useEffect(() => {
        const borderColorChanged = pdfWhiteLabeling.checklist_scr_border_color !== pdfDetails.checklist_scr_border_color;
        const borderWidthChanged = pdfWhiteLabeling.checklist_scr_border_width !== pdfDetails.checklist_scr_border_width;
        const imagesChanged = pdfWhiteLabeling.pdf_cover_image.file;

        setHasChanges(borderColorChanged || borderWidthChanged || !!imagesChanged);
    }, [pdfDetails, pdfWhiteLabeling]);

    return (
        <>
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-surface border border-border flex items-center justify-center">
                        <FileText className="w-4 h-4 text-foreground" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">PDF Customization</h3>
                        <p className="text-sm text-muted-foreground">
                            Style your exported PDF documents.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* LEFT */}
                    <div className="space-y-6">
                        {/* Cover */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium">Cover Page</label>
                                {pdfWhiteLabeling.pdf_cover_image.url && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                                )}
                            </div>

                            {/* <div className="flex items-center gap-4">
                            <div className="w-16 h-22 rounded-lg border bg-surface flex items-center justify-center overflow-hidden">
                                {coverPage ? (
                                    <img
                                        src={coverPage}
                                        alt="Cover"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Image className="w-4 h-4 text-muted-foreground/40" />
                                )}
                            </div>

                            <div className="flex flex-col gap-2">
                                <label
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer text-sm ${dragOver
                                        ? "border-primary bg-primary/5 text-primary"
                                        : "border-border hover:border-primary/50"
                                        }`}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragOver(true);
                                    }}
                                    onDragLeave={() => setDragOver(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setDragOver(false);
                                        if (e.dataTransfer.files[0])
                                            handleFile(e.dataTransfer.files[0]);
                                    }}
                                >
                                    <input
                                        type="file"
                                        hidden
                                        accept="image/*"
                                        onChange={(e) => {
                                            if (e.target.files?.[0]) handleFile(e.target.files[0]);
                                        }}
                                    />
                                    <Upload className="w-3.5 h-3.5" />
                                    {coverPage ? "Replace" : "Select file"}
                                </label>
                                <span className="text-xs text-muted-foreground">
                                    2480 × 3508px recommended
                                </span>
                            </div>

                            {coverPage && (
                                <button
                                    onClick={() => onCoverPageChange(null)}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div> */}
                            {/* Pdf Asset */}
                            <div className="grid gap-6">
                                <LogoUploader
                                    label=""
                                    sublabel=""
                                    originalValue={pdfDetails.cover}
                                    value={pdfWhiteLabeling.pdf_cover_image.url}
                                    onChange={(data) =>
                                        setPdfWhiteLabeling(prev => ({
                                            ...prev,
                                            pdf_cover_image: data
                                        }))
                                    }
                                    requiredWidth={2480}
                                    requiredHeight={3508}
                                />
                            </div>
                        </div>

                        {/* Border Color */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium">Border Color</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="color"
                                    value={pdfWhiteLabeling.checklist_scr_border_color}
                                    onChange={(e) =>
                                        setPdfWhiteLabeling(prev => ({
                                            ...prev,
                                            checklist_scr_border_color: e.target.value
                                        }))
                                    }
                                    className="w-9 h-9 border cursor-pointer"
                                />
                                <Input
                                    value={pdfWhiteLabeling.checklist_scr_border_color.toUpperCase()}
                                    onChange={(e) =>
                                        setPdfWhiteLabeling(prev => ({
                                            ...prev,
                                            checklist_scr_border_color: e.target.value
                                        }))
                                    }
                                    className="w-28 font-mono text-sm"
                                />
                            </div>
                        </div>

                        {/* Border Width */}
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <label className="text-sm font-medium">Border Width</label>
                                <span className="text-xs font-mono">{pdfWhiteLabeling.checklist_scr_border_width}px</span>
                            </div>

                            <Slider
                                value={[pdfWhiteLabeling.checklist_scr_border_width]}
                                onValueChange={([v]) =>
                                    setPdfWhiteLabeling(prev => ({
                                        ...prev,
                                        checklist_scr_border_width: v
                                    }))
                                }
                                min={1}
                                max={20}
                                step={1}
                            />
                        </div>
                    </div>

                    {/* PREVIEW */}
                    <div className="flex flex-col items-center justify-center">
                        <p className="text-xs mb-3 uppercase tracking-wider">Preview</p>

                        <div
                            className="w-36 h-48 rounded-lg bg-card flex items-center justify-center shadow-lg"
                            style={{ border: `${pdfWhiteLabeling.checklist_scr_border_width}px solid ${pdfWhiteLabeling.checklist_scr_border_color}` }}
                        >
                            {pdfWhiteLabeling.pdf_cover_image.url ? (
                                <img
                                    src={pdfWhiteLabeling.pdf_cover_image.url}
                                    alt="Preview"
                                    className="w-full h-full object-cover rounded-sm"
                                />
                            ) : (
                                <FileText className="w-6 h-6 text-muted-foreground/30" />
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <div className="text-right">
                <Button className="cursor-pointer" disabled={imagesSaving || !hasChanges} onClick={() => {setHasChanges(false);onSave(pdfWhiteLabeling)}}>
                    <Upload className="w-4 h-4" /> {imagesSaving ? 'Saving...' : 'Save'}
                </Button>
            </div>
        </>
    );
}