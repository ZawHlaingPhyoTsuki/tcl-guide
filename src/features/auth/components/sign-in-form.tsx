"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import z from "zod";

import { authClient } from "@/lib/auth-client";
import { useDictionary } from "@/i18n/dictionary-provider";

import { AuthShell, FieldError } from "@/components/auth-shell";

export default function SignInForm() {
  const router = useRouter();
  const t = useDictionary();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      try {
        const { error } = await authClient.signIn.email(value);
        if (error) throw new Error(error.message);
        router.push("/dashboard");
        router.refresh();
        toast.success(t.auth.signInSuccess);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Sign-in failed");
      }
    },
    validators: {
      onSubmit: z.object({
        email: z.email("Invalid email address"),
        password: z.string().min(1, "Enter your password"),
      }),
    },
  });

  return (
    <AuthShell title={t.auth.welcomeBack} footer={null}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field name="email">
          {(field) => (
            <div className="space-y-2">
              <Label htmlFor={field.name}>{t.auth.email}</Label>
              <Input
                id={field.name}
                name={field.name}
                type="email"
                autoComplete="email"
                className="h-11"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="password">
          {(field) => (
            <div className="space-y-2">
              <Label htmlFor={field.name}>{t.auth.password}</Label>
              <Input
                id={field.name}
                name={field.name}
                type="password"
                autoComplete="current-password"
                className="h-11"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
              />
              <FieldError errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Subscribe
          selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
        >
          {({ canSubmit, isSubmitting }) => (
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-full text-base font-semibold shadow-md shadow-primary/25"
              disabled={!canSubmit || isSubmitting}
            >
              {isSubmitting ? t.auth.submitting : t.auth.signIn}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </AuthShell>
  );
}
