"use client";

/**
 * Create-workspace (registration) form — provisions a church + its first
 * admin user. React Hook Form + Zod, wired to the auth store's `register`.
 *
 * Two distinct emails are collected: your personal login email (`email`) and
 * the church's public contact email (`churchEmail`).
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowRight,
  Building2,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { registerSchema, type RegisterValues } from "@/validators/auth";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage, isApiError } from "@/lib/errors";
import { ROUTES } from "@/lib/auth-config";
import { FloatingInput, PasswordStrength, SubmitButton } from "./auth-form";

export function CreateWorkspaceForm() {
  // Aliased: `register` below is React Hook Form's field registrar.
  const { register: createWorkspace } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      churchName: "",
      churchEmail: "",
      password: "",
      churchPhone: "",
      churchAddress: "",
    },
  });

  const password = watch("password");

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createWorkspace({
        fullName: values.fullName,
        email: values.email,
        churchName: values.churchName,
        churchEmail: values.churchEmail,
        password: values.password,
        // Send optional fields only when actually filled in.
        churchPhone: values.churchPhone?.trim() || undefined,
        churchAddress: values.churchAddress?.trim() || undefined,
      });
      toast.success("Workspace created — welcome to ChurchSync!");

      // Hard navigation — NOT router.replace. Crossing the auth boundary must
      // re-run the edge `proxy.ts` with the freshly-set session cookie and
      // rebuild the router cache, so a stale logged-out prefetch of /dashboard
      // can't bounce the new user back to sign-in.
      window.location.replace(ROUTES.dashboard);
    } catch (error) {
      // Surface backend field-level errors inline when present.
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof RegisterValues, { message });
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Your admin account
      </p>
      <FloatingInput
        label="Your full name"
        type="text"
        icon={User}
        autoComplete="name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <FloatingInput
        label="Your email"
        type="email"
        icon={Mail}
        autoComplete="email"
        error={errors.email?.message}
        hint="You'll sign in with this email."
        {...register("email")}
      />
      <div>
        <FloatingInput
          label="Create password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="mt-2">
          <PasswordStrength value={password} />
        </div>
      </div>

      <p className="pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Your church workspace
      </p>
      <FloatingInput
        label="Church name"
        type="text"
        icon={Building2}
        error={errors.churchName?.message}
        {...register("churchName")}
      />
      <FloatingInput
        label="Church email"
        type="email"
        icon={Mail}
        error={errors.churchEmail?.message}
        hint="The church's public contact email."
        {...register("churchEmail")}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FloatingInput
          label="Church phone (optional)"
          type="tel"
          icon={Phone}
          autoComplete="tel"
          error={errors.churchPhone?.message}
          {...register("churchPhone")}
        />
        <FloatingInput
          label="Church address (optional)"
          type="text"
          icon={MapPin}
          autoComplete="street-address"
          error={errors.churchAddress?.message}
          {...register("churchAddress")}
        />
      </div>

      <SubmitButton loading={isSubmitting}>
        Create workspace
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </SubmitButton>
    </form>
  );
}
