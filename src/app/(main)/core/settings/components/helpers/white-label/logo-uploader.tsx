"use client";

import { useState } from "react";
import { X, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WhitelabelLogoPreview } from "./whitelabel-logo-preview";
import { WhitelabelCompositePreview } from "./whitelabel-composite-preview";
import { SnapHelpLogoPreview } from "./snaphelp-logo-preview";
import { TrackHelpSplashPreview } from "./trackhelp-splash-preview";
import { TrackHelpBackgroundPreview } from "./trackhelp-background-preview";
import { TrackHelpTabletSplashPreview } from "./trackhelp-tablet-splash-preview";
import { TrackHelpTabletBackgroundPreview } from "./trackhelp-tablet-background-preview";

interface LogoUploaderProps {
    label: string;
    sublabel?: string;
    originalValue: string | null;
    value: string | null;
    onChange: (data: { url: string | null; file: File | null }) => void;
    requiredWidth?: number;
    requiredHeight?: number;
    previewType?: "login" | "composite" | "snapHelp" | "trackHelpSplash" | "trackHelpBackground" | "trackHelpTabletSplash" | "trackHelpTabletBackground";
    deviceType?: "phone" | "tablet";
}

const LogoUploader = ({
    label,
    sublabel,
    originalValue,
    value,
    onChange,
    requiredWidth,
    requiredHeight,
    previewType,
    deviceType = "phone"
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

            <div className="flex items-center gap-3">
                {/* Thumbnail */}
                <div className="flex items-center flex-1 gap-6 justify-center">
                    {previewType === "login" && label === "Login & Side Navbar" && (
                        <div className="w-20 h-20 rounded-xl border bg-muted flex items-center justify-center overflow-hidden shadow-inner">
                            {originalValue ? (
                                <WhitelabelLogoPreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-contain" />
                                </WhitelabelLogoPreview>
                            ) : (
                                <ImageIcon className="w-4 h-4 text-muted-foreground/40" />
                            )}
                        </div>
                    )}
                    <div className="w-20 h-20 rounded-xl border bg-muted flex items-center justify-center overflow-hidden shadow-inner">
                        {originalValue ? (
                            previewType === "composite" && label === "Login & Side Navbar" ? (
                                <WhitelabelCompositePreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-contain" />
                                </WhitelabelCompositePreview>
                            ) : previewType === "login" && label === "Login & Side Navbar" ? (
                                <WhitelabelLogoPreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-contain" />
                                </WhitelabelLogoPreview>
                            ) : previewType === "snapHelp" && label === "Logo" ? (
                                <SnapHelpLogoPreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-contain" />
                                </SnapHelpLogoPreview>
                            ) : previewType === "trackHelpSplash" && label === "Splash Screen" ? (
                                <TrackHelpSplashPreview
                                    imageUrl={originalValue}
                                    deviceType={deviceType}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                                </TrackHelpSplashPreview>
                            ) : previewType === "trackHelpBackground" && label === "Background" ? (
                                <TrackHelpBackgroundPreview
                                    imageUrl={originalValue}
                                    deviceType={deviceType}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                                </TrackHelpBackgroundPreview>
                            ) : previewType === "trackHelpTabletSplash" && label === "Splash Screen" ? (
                                <TrackHelpTabletSplashPreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                                </TrackHelpTabletSplashPreview>
                            ) : previewType === "trackHelpTabletBackground" && label === "Background" ? (
                                <TrackHelpTabletBackgroundPreview
                                    imageUrl={originalValue}
                                    wrapperClassName="w-full h-full"
                                >
                                    <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                                </TrackHelpTabletBackgroundPreview>
                            ) : (
                                <img src={originalValue} alt={label} className="w-full h-full object-cover" />
                            )
                        ) : (
                            <ImageIcon className="w-4 h-4 text-muted-foreground/40" />
                        )}
                    </div>
                </div>

                {/* IMAGE PREVIEW */}
                <div className="flex flex-1 justify-center">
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
                        <div className="max-w-md flex-1 flex flex-col">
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
        </div>
    );
};

export default LogoUploader;