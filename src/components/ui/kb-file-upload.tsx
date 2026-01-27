"use client";

import * as React from "react";
import { Upload, X, FileText, File as FileIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface KBFileUploadProps {
  file: File | null;
  setFile: (file: File | null) => void;
  className?: string;
  disabled?: boolean;
  accept?: string;
}

export default function KBFileUpload({
  file,
  setFile,
  className,
  disabled = false,
  accept = ".jpg,.jpeg,.png,.gif,.webp,.pdf",
}: KBFileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [dragRejected, setDragRejected] = React.useState(false);
  const [previewURL, setPreviewURL] = React.useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);

  // File type validation
  const isFileTypeAllowed = (file: File): boolean => {
    if (!accept) return true;
    
    const acceptedTypes = accept.split(',').map(type => type.trim().toLowerCase());
    const fileName = file.name.toLowerCase();
    const fileType = file.type.toLowerCase();
    
    return acceptedTypes.some(acceptType => {
      if (acceptType.startsWith('.')) {
        // Extension-based validation
        return fileName.endsWith(acceptType);
      } else {
        // MIME type validation
        return fileType === acceptType || fileType.startsWith(acceptType.replace('/*', '/'));
      }
    });
  };

  const handleFile = (singleFile: File | null) => {
    if (!singleFile) {
      setFile(null);
      setPreviewURL(null);
      return;
    }

    // Validate file type
    if (!isFileTypeAllowed(singleFile)) {
      // Don't set the file, just return
      return;
    }

    setFile(singleFile);

    // If image → generate preview
    if (singleFile.type.startsWith("image/")) {
      const url = URL.createObjectURL(singleFile);
      setPreviewURL(url);
    } else {
      setPreviewURL(null);
    }
  };

  const handleFiles = (fileList: FileList | null) => {
    const singleFile = fileList?.[0] ?? null;
    handleFile(singleFile);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setDragRejected(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      
      if (!isFileTypeAllowed(file)) {
        setDragRejected(true);
        // Auto-clear rejection state after 3 seconds
        setTimeout(() => setDragRejected(false), 3000);
      } else {
        handleFiles(e.dataTransfer.files);
      }
      
      e.dataTransfer.clearData();
    }
  };

  const renderFileIcon = () => {
    if (!file) return null;

    if (file.type.startsWith("image/") && previewURL) {
      return (
        <img
          src={previewURL}
          alt="preview"
          className="h-10 w-10 rounded-md object-cover border"
        />
      );
    }

    if (file.type === "application/pdf")
      return <FileText className="size-5 text-foreground" />;

    if (file.type.startsWith("text/"))
      return <FileText className="size-5 text-foreground" />;

    return <FileIcon className="size-5 text-foreground" />;
  };

  const getFileSizeInMB = (fileSizeInBytes: number) => {
    return (fileSizeInBytes / (1024 * 1024)).toFixed(2);
  };

  return (
    <div className={cn("w-full", className, disabled && "cursor-not-allowed opacity-50")}>
      {/* Dropzone */}
      <div
        className={cn(
          "mx-auto flex w-full flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 cursor-pointer transition",
          dragRejected
            ? "border-red-400 bg-red-100/60"
            : dragActive
            ? "border-blue-400 bg-blue-100/60"
            : "border-input hover:bg-accent/20",
          disabled && "cursor-not-allowed"
        )}
        onClick={() => {
          if (!disabled) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!disabled) {
            setDragActive(true);
            setDragRejected(false);
          }
        }}
        onDragLeave={() => {
          setDragActive(false);
          setDragRejected(false);
        }}
        onDrop={onDrop}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={false}
          onChange={(e) => handleFiles(e.currentTarget.files)}
          accept={accept}
          className="hidden"
          disabled={disabled}
        />

        {!file ? (
          <>
            <Upload className={cn("mb-2 size-6", dragRejected ? "text-red-500" : "text-muted-foreground")} />
            {dragRejected ? (
              <>
                <p className="text-sm font-medium text-red-600">
                  Invalid file type
                </p>
                <p className="text-xs text-red-500">
                  Only {accept?.replace(/\./g, '').replace(/,/g, ', ')} files are allowed
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground">
                  {accept?.includes("csv") ? "CSV files only" : "Images, PDFs (Max 10MB)"}
                </p>
              </>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-1">
            {renderFileIcon()}
            <p className="text-sm font-medium text-foreground text-center line-clamp-1 max-w-full px-2">
              {file.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {getFileSizeInMB(file.size)} MB
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleFile(null);
              }}
              disabled={disabled}
              className="mt-1 h-auto p-1"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Selected File Preview Modal - Only for images */}
      {file && previewURL && file.type.startsWith("image/") && (
        <>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className="relative mt-4 rounded-lg bg-muted p-3 cursor-pointer hover:bg-muted/80 transition"
                  onClick={() => setPreviewOpen(true)}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={previewURL}
                      alt="preview"
                      className="h-10 w-10 rounded-md object-cover border"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Click to view full image
                      </p>
                    </div>
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent>Click to view image</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Image Preview Dialog */}
          <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Image Preview</DialogTitle>
              </DialogHeader>
              <div className="flex items-center justify-center bg-muted rounded-lg">
                <img
                  src={previewURL}
                  alt="full-preview"
                  className="max-h-96 w-auto rounded-lg"
                />
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
