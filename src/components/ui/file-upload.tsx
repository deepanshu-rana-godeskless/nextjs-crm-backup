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


interface FileUploadProps {
  files: File[];
  setFiles: (files: File[]) => void;
  className?: string;
  disabled?: boolean;
}

export default function FileUpload({ files, setFiles, className, disabled = false }: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [previewURL, setPreviewURL] = React.useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);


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
    <div className={cn("sm:max-w-lg flex justify-center w-full", className, disabled && "cursor-not-allowed opacity-50")}>
      <div className="w-full max-w-lg">
        {/* Dropzone */}
        <div
          className={cn(
            "mx-auto flex w-full max-w-sm flex-col items-center justify-center rounded-md border border-dashed px-2 px-6 py-10 cursor-pointer transition",
            dragActive
              ? "border-blue-400 bg-blue-100/60"
              : "border-input hover:bg-accent/20",
            disabled && "cursor-not-allowed"
          )}
          onClick={() => { if (!disabled) inputRef.current?.click(); }}
          onDragOver={(e) => {
            if (disabled) return;
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => { if (!disabled) setDragActive(false); }}
          onDrop={e => { if (!disabled) onDrop(e); }}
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
              disabled={disabled}
            />
            {/* Small Note */}
            <p className="text-xs text-muted-foreground mb-3">
              {disabled ? (
                <span className="bold">
                  Hang tight! File uploads aren’t available while you’re editing the ticket.
                </span>
              ) : (
                <>
                  You can upload <strong>images</strong>, <strong>PDFs</strong>, <strong>text files</strong>, or <strong>videos</strong> to attach them to this ticket.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Selected File Preview */}
        {files && files.length > 0 && (
          <>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    className={cn(
                      "relative mt-6 rounded-lg bg-muted p-3 transition",
                      !disabled && files[0].type.startsWith("image/")
                        ? "cursor-pointer hover:bg-muted/80"
                        : "cursor-default"
                    )}
                    onClick={() => {
                      if (disabled) return;
                      if (files[0].type.startsWith("image/")) {
                        setPreviewOpen(true);
                      }
                    }}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1 rounded-sm p-2 text-muted-foreground hover:text-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (disabled) return;
                        setFiles([]);
                        setPreviewURL(null);
                      }}
                      disabled={disabled}
                    >
                      <X className="size-4" aria-hidden />
                    </Button>

                    <div className="flex items-center space-x-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-background shadow-sm ring-1 ring-input">
                        {renderFileIcon(files[0])}
                      </span>

                      <div className="w-full">
                        <p className="text-xs font-medium text-foreground">
                          {files[0].name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {(files[0].size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                    </div>
                  </div>
                </TooltipTrigger>
                {!disabled && files[0].type.startsWith("image/") && (
                  <TooltipContent side="bottom">
                    <p className="text-xs">Click to preview in full size</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>

            {/* Image Preview Dialog */}
            <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
              <DialogContent className="max-w-xl">
                <DialogHeader>
                  <DialogTitle>Attachment Preview</DialogTitle>
                </DialogHeader>

                {previewURL && (
                  <img
                    src={previewURL}
                    alt="Uploaded preview"
                    className="w-full max-h-[90vh] rounded-md object-contain"
                  />
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
      </div>
    </div>
  );
}
