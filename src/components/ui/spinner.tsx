
import { LoaderIcon, Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }

function SpinnerCustom({ className }: { className?: string }) {
  return (
    <div className="flex items-center gap-4">
      <LoaderIcon
        role="status"
        aria-label="Loading"
        className={cn("size-8 animate-spin text-primary", className)}
      />
    </div>
  )
}

export { SpinnerCustom }