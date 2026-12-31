"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { Loader2, Sun, Moon, Monitor, LogOut } from "lucide-react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { profileUpdateSchema } from "@/lib/validations";
import type { ProfileUpdateSchema } from "@/lib/validations";
import { updateProfile, deleteAccount } from "@/actions/profile";
import { signOut } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";

interface ProfileFormProps {
  initialValues: Pick<
    Profile,
    "display_name" | "timezone" | "week_start_day" | "theme"
  >;
}

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
];

const inputClass =
  "flex h-9 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm " +
  "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

const THEME_OPTIONS = [
  { value: "light" as const, label: "Light", Icon: Sun },
  { value: "dark" as const, label: "Dark", Icon: Moon },
  { value: "system" as const, label: "System", Icon: Monitor },
];

export function ProfileForm({ initialValues }: ProfileFormProps) {
  const { setTheme } = useTheme();

  const [isPending, setIsPending] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">(
    "idle",
  );
  const [saveError, setSaveError] = useState("");

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileUpdateSchema>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      display_name: initialValues.display_name,
      timezone: initialValues.timezone,
      week_start_day: initialValues.week_start_day,
      theme: initialValues.theme,
    },
  });

  const selectedTheme = watch("theme");

  // Clear delete confirm text when dialog closes
  useEffect(() => {
    if (!showDeleteDialog) {
      setDeleteConfirmText("");
    }
  }, [showDeleteDialog]);

  async function onSubmit(values: ProfileUpdateSchema) {
    setIsPending(true);
    setSaveStatus("idle");
    const result = await updateProfile(values);
    setIsPending(false);
    if (result.success) {
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 3000);
    } else {
      setSaveStatus("error");
      setSaveError(result.error);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmText !== "DELETE") return;
    setIsDeleting(true);
    // deleteAccount() calls redirect() — it will navigate away
    await deleteAccount();
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ── Display name ── */}
        <div>
          <label
            htmlFor="display_name"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Display name
          </label>
          <input
            id="display_name"
            type="text"
            {...register("display_name")}
            className={inputClass}
            placeholder="Your name"
          />
          {errors.display_name && (
            <p className="mt-1 text-sm text-destructive">
              {errors.display_name.message}
            </p>
          )}
        </div>

        {/* ── Timezone ── */}
        <div>
          <label
            htmlFor="timezone"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Timezone
          </label>
          <select
            id="timezone"
            {...register("timezone")}
            className={inputClass}
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
          {errors.timezone && (
            <p className="mt-1 text-sm text-destructive">
              {errors.timezone.message}
            </p>
          )}
        </div>

        {/* ── Week starts on ── */}
        <div>
          <label
            htmlFor="week_start_day"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Week starts on
          </label>
          <select
            id="week_start_day"
            value={watch("week_start_day")}
            onChange={(e) =>
              setValue(
                "week_start_day",
                parseInt(e.target.value, 10) as 0 | 1,
                { shouldValidate: true },
              )
            }
            className={inputClass}
          >
            <option value={0}>Sunday</option>
            <option value={1}>Monday</option>
          </select>
          {errors.week_start_day && (
            <p className="mt-1 text-sm text-destructive">
              {errors.week_start_day.message}
            </p>
          )}
        </div>

        {/* ── Theme ── */}
        <div>
          <span className="block text-sm font-medium text-foreground mb-2">
            Theme
          </span>
          <div className="grid grid-cols-3 gap-3">
            {THEME_OPTIONS.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setValue("theme", value, { shouldValidate: true });
                  setTheme(value);
                }}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors",
                  selectedTheme === value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-muted",
                )}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
          {errors.theme && (
            <p className="mt-1 text-sm text-destructive">
              {errors.theme.message}
            </p>
          )}
        </div>

        {/* ── Status feedback ── */}
        {saveStatus === "success" && (
          <p className="text-sm text-success font-medium">
            Settings saved successfully.
          </p>
        )}
        {saveStatus === "error" && (
          <p className="text-sm text-destructive">{saveError}</p>
        )}

        {/* ── Save button ── */}
        <button
          type="submit"
          disabled={isPending}
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-lg px-5",
            "bg-primary text-primary-foreground text-sm font-medium",
            "hover:bg-primary-hover transition-colors",
            "disabled:opacity-50 disabled:cursor-not-allowed",
          )}
        >
          {isPending ? (
            <Loader2 className="animate-spin size-4" aria-hidden="true" />
          ) : (
            "Save changes"
          )}
        </button>
      </form>

      {/* ── Sign out ── */}
      <div className="mt-6 pt-6 border-t border-border">
        <form action={async () => { await signOut(); }}>
          <button
            type="submit"
            className={cn(
              "inline-flex h-9 items-center gap-2 justify-center rounded-lg px-4",
              "border border-border text-sm font-medium text-foreground",
              "hover:bg-muted transition-colors",
            )}
          >
            <LogOut size={16} aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>

      {/* ── Danger zone ── */}
      <div className="mt-10 pt-6 border-t border-border">
        <h2 className="text-base font-semibold text-foreground mb-1">
          Danger zone
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Once you delete your account, there is no going back. All your habits,
          goals, and progress will be permanently removed.
        </p>
        <button
          type="button"
          onClick={() => setShowDeleteDialog(true)}
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-lg px-4",
            "border border-destructive text-destructive text-sm font-medium",
            "hover:bg-destructive/10 transition-colors",
          )}
        >
          Delete account
        </button>
      </div>

      {/* ── Delete account confirmation dialog ── */}
      <AlertDialog.Root open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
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
            "w-[min(90vw,420px)] rounded-2xl bg-card p-6 shadow-xl",
            "data-[ending-style]:opacity-0 data-[ending-style]:scale-95",
            "data-[starting-style]:opacity-0 data-[starting-style]:scale-95",
            "transition-all duration-200",
          )}
        >
          <AlertDialog.Title className="text-lg font-semibold text-foreground mb-2">
            Delete account
          </AlertDialog.Title>
          <AlertDialog.Description className="text-sm text-muted-foreground mb-4">
            This will permanently delete your account and all data. This cannot
            be undone. Type{" "}
            <span className="font-mono font-semibold text-foreground">
              DELETE
            </span>{" "}
            to confirm.
          </AlertDialog.Description>
          <input
            type="text"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="Type DELETE to confirm"
            className={cn(inputClass, "mb-4")}
            autoComplete="off"
          />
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
            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={deleteConfirmText !== "DELETE" || isDeleting}
              className={cn(
                "inline-flex h-9 items-center justify-center rounded-lg px-4",
                "text-sm font-medium bg-destructive/10 text-destructive",
                "hover:bg-destructive/20 transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              {isDeleting ? (
                <Loader2 className="animate-spin size-4" aria-hidden="true" />
              ) : (
                "Delete account"
              )}
            </button>
          </div>
        </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
