"use client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ErrorPopUp({
  open,
  onClose,
  diffTimeFlag,
}: {
  open: boolean;
  onClose: () => void;
  diffTimeFlag: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Warning!</DialogTitle>
        </DialogHeader>
        <p className="text-center mt-4 text-slate-600">
          {diffTimeFlag
            ? "For updating, the selected visits should have the same timings."
            : "Only Recurring visits can be updated collectively."}
        </p>
      </DialogContent>
    </Dialog>
  );
}
