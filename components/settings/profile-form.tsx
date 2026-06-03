"use client";

/**
 * ProfileForm — the signed-in user's self-service profile editor.
 *
 *   • Name      — edited here, saved via `PATCH /api/profile`.
 *   • Avatar    — uploaded via `POST /api/profile/avatar`, or cleared with a
 *                 `PATCH /api/profile` ({ avatarUrl: null }). Both act
 *                 immediately, independent of the "Save changes" button.
 *
 * `email` and `role` are read-only — the backend rejects changes to them.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Save, ShieldCheck } from "lucide-react";
import { profileSchema, type ProfileValues } from "@/validators/profile";
import { useAuth } from "@/hooks/use-auth";
import { ROLE_META } from "@/lib/rbac";
import { getErrorMessage, isApiError } from "@/lib/errors";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input, Label } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs font-medium text-danger">{message}</p>;
}

export function ProfileForm() {
  const { user, updateProfile, uploadAvatar } = useAuth();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    // Keeps the form in sync once the session hydrates.
    values: { fullName: user?.fullName ?? "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    try {
      await updateProfile({ fullName: data.fullName.trim() });
      toast.success("Your profile has been updated.");
      reset(data);
    } catch (error) {
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof ProfileValues, { message });
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  // Session still hydrating — show a lightweight skeleton.
  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your profile</CardTitle>
          <CardDescription>Loading your account details…</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-24 w-24 rounded-full" />
          <Skeleton className="h-9 w-full" />
        </CardContent>
      </Card>
    );
  }

  const roleMeta = ROLE_META[user.role];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your profile</CardTitle>
        <CardDescription>
          Update your personal account details. These are visible to your team
          across the workspace.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Avatar — uploads immediately via its own endpoint */}
        <div className="space-y-2">
          <Label>Profile photo</Label>
          <ImageUpload
            name={user.fullName}
            value={user.avatarUrl}
            shape="circle"
            uploadLabel="Upload photo"
            onUpload={(file) => uploadAvatar(file)}
            onRemove={() => updateProfile({ avatarUrl: null })}
          />
        </div>

        {/* Name — saved with the button below */}
        <form id="profile-form" onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="profile-fullName">Full name</Label>
              <Input
                id="profile-fullName"
                placeholder="e.g. Jane A. Doe"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                {...register("fullName")}
              />
              <FieldError message={errors.fullName?.message} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-email">Email address</Label>
              <Input id="profile-email" value={user.email} readOnly disabled />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <div className="flex h-9 items-center">
                <Badge variant="outline">
                  <ShieldCheck className="h-3 w-3" />
                  {roleMeta.label}
                </Badge>
              </div>
            </div>
          </div>
        </form>
      </CardContent>

      <CardFooter className="justify-between">
        <p className="text-xs text-muted-foreground">
          Your email and role are managed by a workspace admin.
        </p>
        <Button
          type="submit"
          form="profile-form"
          variant="primary"
          disabled={!isDirty || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save changes
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
