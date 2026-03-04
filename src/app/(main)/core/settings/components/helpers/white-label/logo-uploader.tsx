"use client";

import { useState } from "react";
import { X, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface LogoUploaderProps {
    label: string;
    sublabel?: string;
    originalValue: string | null;
    value: string | null;
    onChange: (data: { url: string | null; file: File | null }) => void;
    requiredWidth?: number;
    requiredHeight?: number;
}

const LogoUploader = ({
    label,
    sublabel,
    originalValue,
    value,
    onChange,
    requiredWidth,
    requiredHeight
}: LogoUploaderProps) => {
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const ALLOWED_TYPES = ["image/jpg", "image/png", "image/svg+xml"];

    const handleFile = (file: File) => {
        // Validate file type
        if (!ALLOWED_TYPES.includes(file.type)) {
            setError("Only JPG, PNG, and SVG files are allowed");
            onChange({ url: null, file: null });
            return;
        }

        const objectUrl = URL.createObjectURL(file);

        // SVG does not always have reliable width/height from Image()
        // so skip dimension validation if SVG
        if (file.type === "image/svg+xml") {
            setError(null);
            onChange({ url: objectUrl, file });
            return;
        }
        const img = new window.Image();

        img.onload = () => {
            const validWidth = !requiredWidth || img.width === requiredWidth;
            const validHeight = !requiredHeight || img.height === requiredHeight;

            if (!validWidth || !validHeight) {
                setError(
                    `Image must be ${requiredWidth ?? img.width} × ${requiredHeight ?? img.height
                    } px`
                );
                URL.revokeObjectURL(objectUrl);
                onChange({ url: null, file: null }); // remove invalid image
                return;
            }

            setError(null);
            onChange({ url: objectUrl, file });
        };

        img.onerror = () => {
            setError("Invalid image file");
            URL.revokeObjectURL(objectUrl);
            onChange({ url: null, file: null });
        };

        img.src = objectUrl;
    };

    return (
        <div className="space-y-2.5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">{label}</label>
                    {label && value && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                </div>

                {requiredWidth && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                        {requiredWidth}×{requiredHeight}px
                    </span>
                )}
            </div>

            {sublabel && (
                <p className="text-xs text-muted-foreground -mt-1">{sublabel}</p>
            )}

            <div className="flex items-center justify-evenly gap-3">
                {/* Thumbnail */}
                <div className="w-20 h-20 rounded-xl border bg-muted flex items-center justify-center overflow-hidden shadow-inner">
                    {originalValue ? (
                        <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                    ) : (
                        <ImageIcon className="w-4 h-4 text-muted-foreground/40" />
                    )}
                </div>

                {/* IMAGE PREVIEW */}
                {value ? (
                    <Card className="relative flex-1 max-w-md group p-6 flex items-center justify-center min-h-[140px] bg-muted/40 hover:bg-muted transition-colors">
                        <div className="relative w-full h-20">
                            <Image
                                src={value}
                                alt={label}
                                fill
                                className="object-contain"
                                unoptimized
                            />
                        </div>

                        {/* ACTIONS */}
                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {/* <label className="cursor-pointer">
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) handleFile(e.target.files[0]);
                                    }}
                                />
                            </label> */}

                            <Button
                                size="icon"
                                variant="destructive"
                                onClick={() => onChange({ url: null, file: null })}
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    </Card>
                ) : (
                    /* DROPZONE */
                    <div className="flex-1 max-w-md flex flex-col">
                        <label
                            className={`flex flex-col items-center justify-center min-h-[140px] rounded-xl border-2 border-dashed cursor-pointer transition-all ${dragOver
                                ? "border-primary bg-primary/5 scale-[1.01]"
                                : "border-border hover:border-primary/50 hover:bg-muted/40"
                                }`}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOver(true);
                            }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setDragOver(false);
                                if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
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

                            <div className="flex flex-col items-center gap-3 text-muted-foreground">
                                <div className="w-12 h-12 rounded-xl bg-muted border flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5" />
                                </div>

                                <div className="text-center">
                                    <p className="text-sm leading-6 text-foreground">
                                        <span className="font-medium text-primary">Click to upload</span> or drag & drop
                                    </p>
                                    <span className="text-xs mt-0.5 block">
                                        JPG, PNG, SVG
                                    </span>
                                </div>
                            </div>

                        </label>
                        {error && (
                            <p className="text-xs text-red-500 mt-1">{error}</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogoUploader;