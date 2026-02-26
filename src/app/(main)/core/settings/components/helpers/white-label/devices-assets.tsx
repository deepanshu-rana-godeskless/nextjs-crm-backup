"use client";

import { useState } from "react";
import { Upload, X, Image, Smartphone, Tablet, CheckCircle2 } from "lucide-react";

interface AssetRowProps {
    label: string;
    resolution: string;
    value: string | null;
    onChange: (url: string | null) => void;
}

const AssetRow = ({ label, resolution, value, onChange }: AssetRowProps) => {
    const [dragOver, setDragOver] = useState(false);

    const handleFile = (file: File) => {
        const url = URL.createObjectURL(file);
        onChange(url);
    };

    return (
        <div className="flex items-center gap-4 py-4">
            <div className="flex items-center gap-2 w-32 shrink-0">
                <span className="text-sm font-medium">{label}</span>
                {value && <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
            </div>

            {/* Thumbnail */}
            <div className="w-14 h-14 rounded-xl border bg-muted flex items-center justify-center overflow-hidden shadow-inner">
                {value ? (
                    <img src={value} alt={label} className="w-full h-full object-cover" />
                ) : (
                    <Image className="w-4 h-4 text-muted-foreground/40" />
                )}
            </div>

            {/* Upload */}
            <label
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-medium transition-all ${dragOver
                        ? "border-primary bg-primary/5 text-primary scale-[1.02]"
                        : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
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
                <Upload className="w-3.5 h-3.5" />
                {value ? "Replace" : "Select file"}
            </label>

            {value && (
                <button
                    onClick={() => onChange(null)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                    <X className="w-3.5 h-3.5" />
                </button>
            )}

            <span className="text-xs text-muted-foreground ml-auto bg-muted px-2 py-1 rounded-md">
                {resolution}
            </span>
        </div>
    );
};

interface DeviceAssetsProps {
    type: "phone" | "tablet";
    splashScreen: string | null;
    background: string | null;
    onSplashScreenChange: (url: string | null) => void;
    onBackgroundChange: (url: string | null) => void;
}

export default function DeviceAssets({
    type,
    splashScreen,
    background,
    onSplashScreenChange,
    onBackgroundChange,
}: DeviceAssetsProps) {
    const Icon = type === "phone" ? Smartphone : Tablet;
    const label = type === "phone" ? "Phone Assets" : "Tablet Assets";
    const resolution = type === "phone" ? "1179 × 2556px" : "2360 × 1640px";

    return (
        <div className="rounded-2xl border bg-card p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-xl bg-muted border flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                </div>

                <div>
                    <h3 className="text-lg font-semibold">{label}</h3>
                    <p className="text-sm text-muted-foreground">
                        Upload splash screen and background images.
                    </p>
                </div>
            </div>

            <div className="divide-y">
                <AssetRow
                    label="Splash Screen"
                    resolution={resolution}
                    value={splashScreen}
                    onChange={onSplashScreenChange}
                />

                <AssetRow
                    label="Background"
                    resolution={resolution}
                    value={background}
                    onChange={onBackgroundChange}
                />
            </div>
        </div>
    );
};