"use client";
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SpinnerCustom } from "@/components/ui/spinner";
import { Switch as ShadcnSwitch } from "@/components/ui/switch";
import { requestAccountLinkAPI } from "../services";
import { toastError, toastSuccess } from "@/components/ui/sonner";

function isCustomEmailValid(val: string) {
  // Must contain exactly one '@'
  if ((val.match(/@/g) || []).length !== 1) return false;
  const domain = val.split('@')[1];
  const tldPattern = /\.[a-zA-Z]{2,}(\.[a-zA-Z]{2,})+$/;
  const consecutiveDots = /\.\./;
  return !tldPattern.test(domain) && !consecutiveDots.test(val);
}

const FormSchema = z.object({
  email: z.string()
    .email({ message: "Invalid email format." })
    .refine(isCustomEmailValid, { message: "Invalid email format." }),
  mode: z.enum(["forgot", "activate"]),
});



// Expose Switch for parent usage
RegisterForm.Switch = ShadcnSwitch;

export function RegisterForm({ mode, setMode }: { mode: 'forgot' | 'activate'; setMode: (m: 'forgot' | 'activate') => void }) {
  const t = useTranslations("auth");
  const [loading, setLoading] = React.useState(false);
  const [responseMsg, setResponseMsg] = React.useState<string | null>(null);
  const EMAIL_MAX_LENGTH = 100;
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      mode,
    },
  });

  // Keep form mode in sync with parent
  React.useEffect(() => {
    form.setValue("mode", mode);
  }, [mode, form]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setLoading(true);
    setResponseMsg(null);
    try {
      const isForgetPassword = mode === "forgot";
      const result = await requestAccountLinkAPI({
        email: data.email,
        isForgetPassword,
      });
      if (result.status && result.data?.[0]?.msg) {
        setResponseMsg(result.data[0].msg);
        toastSuccess(result.data[0].msg);
      } else if (result.error?.msg) {
        setResponseMsg(result.error.msg);
        toastError(result.error.msg);
      } else {
        setResponseMsg(t("login.unknownError"));
        toastError(t("login.unknownError"));
      }
    } catch (err: any) {
      let userMessage = t("login.unknownError");
      if (
        err?.message?.toLowerCase().includes("fetch") ||
        err?.message?.toLowerCase().includes("network") ||
        (typeof navigator !== "undefined" && !navigator.onLine)
      ) {
        userMessage = t("login.networkError");
      } else if (err?.message) {
        userMessage = err.message;
      }
      setResponseMsg(userMessage);
      toastError(userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 p-4 sm:p-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base">{t("form.emailLabel")}</FormLabel>
              <FormControl>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("form.emailPlaceholder")}
                  autoComplete="email"
                  maxLength={EMAIL_MAX_LENGTH + 1}
                  value={field.value}
                  onChange={e => {
                    const value = e.target.value;
                    if (value.length > EMAIL_MAX_LENGTH) {
                      toastError(t("form.emailMaxLength", { max: EMAIL_MAX_LENGTH }));
                      return;
                    }
                    // Only show toast if input contains '@' and is not valid
                    if (value && value.includes('@') && !isCustomEmailValid(value)) {
                      field.onChange(value);
                      toastError(t("form.invalidEmail"));
                      return;
                    }
                    field.onChange(value);
                  }}
                  className="h-12 text-lg px-4"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button className="w-full h-12 text-base font-semibold" type="submit" disabled={loading}>
          {loading ? (
            <span className="flex items-center justify-center h-6 gap-2">
              <SpinnerCustom className="text-secondary size-5" />
              {t("register.processing")}
            </span>
          ) : mode === 'forgot' ? t("register.sendResetLink") : t("register.sendActivationLink")}
        </Button>
      </form>
    </Form>
  );
}

