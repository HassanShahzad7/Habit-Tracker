"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
      <AlertDialog.Backdrop
        className={cn(
          "fixed inset-0 z-40 bg-black/50",
          "data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
          "transition-opacity duration-200",
        )}
      />
      <AlertDialog.Popup
        className={cn(
          "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "w-[min(90vw,400px)] rounded-2xl bg-card p-6 shadow-xl",
          "data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
          "data-[starting-style]:opacity-0 data-[starting-style]:scale-95",
          "transition-all duration-200",
        )}
      >
        <AlertDialog.Title className="text-lg font-semibold text-foreground mb-2">
          {title}
        </AlertDialog.Title>
        <AlertDialog.Description className="text-sm text-muted-foreground mb-6">
          {description}
        </AlertDialog.Description>
        <div className="flex gap-3 justify-end">
          <AlertDialog.Close
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-lg px-4",
              "text-sm font-medium border border-border bg-background",
              "hover:bg-muted transition-colors",
            )}
          >
            Cancel
          </AlertDialog.Close>
          <AlertDialog.Close
            onClick={onConfirm}
            className={cn(
              "inline-flex h-9 items-center justify-center rounded-lg px-4",
              "text-sm font-medium bg-destructive/10 text-destructive",
              "hover:bg-destructive/20 transition-colors",
            )}
          >
            {confirmLabel}
          </AlertDialog.Close>
        </div>
      </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
