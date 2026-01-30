"use client";

import * as React from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CSVUploaderProps {
  file: File | null;
  setFile: (file: File | null) => void;
  className?: string;
  disabled?: boolean;
  onFileChange?: (file: File | null) => void;
}

export default function CSVUploader({
  file,
  setFile,
  className,
  disabled = false,
  onFileChange,
}: CSVUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [fileError, setFileError] = React.useState<string | null>(null);

  const validateCSVFile = (selectedFile: File): { valid: boolean; error?: string } => {
    // Check file extension
    if (!selectedFile.name.endsWith(".csv")) {
      return { valid: false, error: "File must be in CSV format" };
    }

    // Check MIME type
    const validMimeTypes = [
      "text/csv",
      "application/vnd.ms-excel",
      "application/csv",
      "text/plain",
    ];
    if (!validMimeTypes.includes(selectedFile.type)) {
      return { valid: false, error: "Invalid CSV file format" };
    }

    // Check file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      return { valid: false, error: "File size exceeds 5MB limit" };
    }

    return { valid: true };
  };

  const handleFiles = (fileList: FileList | null) => {
    setFileError(null);
    const selectedFile = fileList?.[0] ?? null;

    if (!selectedFile) {
      setFile(null);
      onFileChange?.(null);
      return;
    }

    const validation = validateCSVFile(selectedFile);
    if (!validation.valid) {
      setFileError(validation.error || "Invalid file");
      setFile(null);
      onFileChange?.(null);
      return;
    }

    setFile(selectedFile);
    onFileChange?.(selectedFile);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFileError(null);
    onFileChange?.(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div
      className={cn("w-full", className, disabled && "cursor-not-allowed opacity-50")}
    >
      <div className="w-full">
        {/* Dropzone */}
        <div
          className={cn(
            "mx-auto flex w-full flex-col items-center justify-center rounded-md border-2 border-dashed px-6 py-10 cursor-pointer transition",
            dragActive
              ? "border-blue-400 bg-blue-100/60"
              : "border-input hover:bg-accent/20",
            disabled && "cursor-not-allowed",
            fileError && "border-destructive bg-destructive/5"
          )}
          onClick={() => {
            if (!disabled) inputRef.current?.click();
          }}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => {
            if (!disabled) setDragActive(false);
          }}
          onDrop={(e) => {
            if (!disabled) onDrop(e);
          }}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            {file ? (
              <FileSpreadsheet className="h-8 w-8 text-green-600" aria-hidden />
            ) : (
              <Upload className="h-8 w-8 text-muted-foreground" aria-hidden />
            )}

            <p className="text-sm leading-6 text-foreground">
              {file ? (
                <span className="font-medium text-green-600">File selected</span>
              ) : (
                <>
                  <span className="font-medium text-primary">Click to upload</span> or drag
                  & drop
                </>
              )}
            </p>

            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".csv"
              onChange={(e) => handleFiles(e.target.files)}
              disabled={disabled}
              aria-label="Upload CSV file"
            />

            {/* Help Text */}
            <p className="text-xs text-muted-foreground">
              {disabled ? (
                <span className="font-semibold">File uploads are currently disabled</span>
              ) : (
                <>
                  CSV format only • Max 50 records • All fields mandatory
                </>
              )}
            </p>
          </div>
        </div>

        {/* Error Message */}
        {fileError && (
          <div className="mt-3 p-3 bg-destructive/10 border border-destructive rounded-md">
            <p className="text-sm text-destructive font-medium">{fileError}</p>
          </div>
        )}

        {/* Selected File Preview */}
        {file && !fileError && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="relative mt-6 rounded-lg bg-muted p-4 transition">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-2 rounded-sm p-2 text-muted-foreground hover:text-foreground"
                    onClick={handleRemoveFile}
                    disabled={disabled}
                  >
                    <X className="size-4" aria-hidden />
                  </Button>

                  <div className="flex items-center space-x-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-background shadow-sm ring-1 ring-input">
                      <FileSpreadsheet className="size-5 text-green-600" />
                    </span>

                    <div className="w-full">
                      <p className="text-xs font-medium text-foreground">{file.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="text-xs">Click the X to remove this file</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
    </div>
  );
}
