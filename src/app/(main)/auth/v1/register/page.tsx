"use client";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Command } from "lucide-react";
import { RegisterForm } from "../../_components/register-form";
import { GoogleButton } from "../../_components/social-auth/google-button";
import { useState } from "react";

export default function RegisterV1() {
  const t = useTranslations("auth.register");
  const tLogin = useTranslations("auth.login");
  const [mode, setMode] = useState<"forgot" | "activate">("forgot");
  return (
    <div className="flex h-dvh">
      <div className="bg-background flex w-full items-center justify-center p-8 lg:w-2/3">
        <div className="w-full max-w-md space-y-10 py-24 lg:py-32">
          <div className="space-y-4 text-center">
            <div className="font-medium tracking-tight">{t("title")}</div>
            <div className="text-muted-foreground mx-auto max-w-xl">
              {t("description")}
            </div>
          </div>
          <div className="space-y-4">
            <RegisterForm mode={mode} setMode={setMode} />
            <GoogleButton className="w-full" variant="outline" />
            <p className="text-muted-foreground text-center text-xs">
              {tLogin("alreadyHaveAccount")}{" "}
              <Link href="login" className="underline text-primary">
                {tLogin("title")}
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-primary hidden lg:block lg:w-1/3">
        <div className="flex h-full flex-col items-center justify-center p-12 text-center">
          <div className="space-y-6">
            <Command className="text-primary-foreground mx-auto size-12" />
            <div className="space-y-2">
              <h1 className="text-primary-foreground text-5xl font-light">{t("sidebarGreeting")}</h1>
              <p className="text-primary-foreground/80 text-xl">{t("sidebarSubtitle")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
