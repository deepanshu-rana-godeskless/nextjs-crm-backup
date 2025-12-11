import * as React from "react";
import {
  FileSpreadsheet,
  Upload,
  X,
  FileText,
  Video,
  File as FileIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  files: File[];
  setFiles: (files: File[]) => void;
  className?: string;
}

export default function FileUpload({ files, setFiles, className }: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [previewURL, setPreviewURL] = React.useState<string | null>(null);

  const handleFiles = (fileList: FileList | null) => {
    const file = fileList?.[0] ?? null;
    if (!file) return setFiles([]);

    setFiles([file]);

    // If image → generate preview
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewURL(url);
    } else {
      setPreviewURL(null);
    }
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

  // Determine which icon to show
  const renderFileIcon = (file: File) => {
    if (file.type.startsWith("image/") && previewURL) {
      return (
        <img
          src={previewURL}
          alt="preview"
          className="h-10 w-10 rounded-md object-cover border"
        />
      );
    }

    if (file.type.startsWith("video/")) return <Video className="size-5 text-foreground" />;

    if (file.type === "application/pdf") return <FileText className="size-5 text-foreground" />;

    if (file.type.startsWith("text/")) return <FileText className="size-5 text-foreground" />;

    return <FileIcon className="size-5 text-foreground" />;
  };

  return (
    <div className={cn("sm:max-w-lg flex justify-center w-full", className)}>
      <div className="w-full max-w-lg">
        <h3 className="text-sm font-medium text-foreground mb-4">File Upload</h3>

        {/* Dropzone */}
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-md border border-dashed px-6 py-10 cursor-pointer transition mx-auto max-w-sm w-full",
            dragActive
              ? "bg-blue-100/60 border-blue-400"
              : "border-input hover:bg-accent/20"
          )}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <Upload className="h-8 w-8 text-muted-foreground" aria-hidden />

            <p className="text-sm leading-6 text-foreground">
              <span className="font-medium text-primary">Click to upload</span> or drag & drop
            </p>

            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={e => handleFiles(e.target.files)}
            />
            {/* Small Note */}
            <p className="text-xs text-muted-foreground mb-3">
              You can upload <strong>images</strong>, <strong>PDFs</strong>, <strong>text files</strong>, and <strong>videos</strong>.
            </p>
          </div>
        </div>

        {/* Selected File Preview */}
        {files.length > 0 && (
          <div className="relative mt-6 rounded-lg bg-muted p-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1 rounded-sm p-2 text-muted-foreground hover:text-foreground"
              onClick={() => {
                setFiles([]);
                setPreviewURL(null);
              }}
            >
              <X className="size-4" aria-hidden />
            </Button>

            <div className="flex items-center space-x-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-background shadow-sm ring-1 ring-input">
                {renderFileIcon(files[0])}
              </span>

              <div className="w-full">
                <p className="text-xs font-medium text-foreground">{files[0].name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {(files[0].size / (1024 * 1024)).toFixed(1)} MB
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
