"use client";

/**
 * Login form — React Hook Form + Zod validation, wired to the auth store.
 *
 * On success the httpOnly session cookie is set by the backend and the user
 * is sent to `?redirect=` (validated) or the dashboard.
 */

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { loginSchema, type LoginValues } from "@/validators/auth";
import { useAuth } from "@/hooks/use-auth";
import { getErrorMessage, isApiError } from "@/lib/errors";
import { ROUTES, safeRedirect } from "@/lib/auth-config";
import { FloatingInput, SubmitButton } from "./auth-form";

export function LoginForm() {
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
      toast.success("Welcome back!");

      // Honor a safe ?redirect= target (set by proxy/RouteGuard), else dashboard.
      const redirect = new URLSearchParams(window.location.search).get(
        "redirect",
      );

      // Hard navigation — NOT router.replace. Crossing the auth boundary must
      // re-run the edge `proxy.ts` with the freshly-set session cookie and
      // rebuild the router cache from scratch. A soft navigation would replay
      // the stale, logged-out prefetch of /dashboard (cached by Next as a
      // redirect back to sign-in) and strand the user here until a manual
      // refresh.
      window.location.replace(safeRedirect(redirect));
    } catch (error) {
      // Surface backend field-level errors inline when present.
      if (isApiError(error) && error.fields) {
        for (const [field, message] of Object.entries(error.fields)) {
          setError(field as keyof LoginValues, { message });
        }
      }
      toast.error(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <FloatingInput
        label="Email address"
        type="email"
        icon={Mail}
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <FloatingInput
        label="Password"
        type="password"
        icon={Lock}
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <div className="flex justify-end">
        <Link
          href={ROUTES.forgotPassword}
          className="text-xs font-medium text-primary transition-colors hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <SubmitButton loading={isSubmitting}>
        Sign in
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </SubmitButton>
    </form>
  );
}
