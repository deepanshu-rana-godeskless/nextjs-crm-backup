"use client";

import { useState } from "react";
import { Upload, X, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface LogoUploaderProps {
    label: string;
    sublabel?: string;
    value: string | null;
    onChange: (url: string | null) => void;
    recommended?: string;
}

const LogoUploader = ({
    label,
    sublabel,
    value,
    onChange,
    recommended,
}: LogoUploaderProps) => {
    const [dragOver, setDragOver] = useState(false);

    const handleFile = (file: File) => {
        const url = URL.createObjectURL(file);
        onChange(url);
    };

    return (
        <div className="space-y-2.5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">{label}</label>
                    {value && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                </div>

                {recommended && (
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                        {recommended}
                    </span>
                )}
            </div>

            {sublabel && (
                <p className="text-xs text-muted-foreground -mt-1">{sublabel}</p>
            )}

            {/* IMAGE PREVIEW */}
            {value ? (
                <Card className="relative group p-6 flex items-center justify-center min-h-[140px] bg-muted/40 hover:bg-muted transition-colors">
                    <div className="relative w-full h-20">
                        <Image
                            src={value}
                            alt={label}
                            fill
                            className="object-contain"
                        />
                    </div>

                    {/* ACTIONS */}
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <label className="cursor-pointer">
                            <input
                                type="file"
                                hidden
                                accept="image/*"
                                onChange={(e) => {
                                    if (e.target.files?.[0]) handleFile(e.target.files[0]);
                                }}
                            />
                            <Button size="icon" variant="secondary">
                                <Upload className="w-4 h-4" />
                            </Button>
                        </label>

                        <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => onChange(null)}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </Card>
            ) : (
                /* DROPZONE */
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
                            <span className="text-sm font-medium block">
                                Drop image or click to upload
                            </span>
                            <span className="text-xs mt-0.5 block">
                                SVG, PNG, JPG up to 2MB
                            </span>
                        </div>
                    </div>
                </label>
            )}
        </div>
    );
};

export default LogoUploader;