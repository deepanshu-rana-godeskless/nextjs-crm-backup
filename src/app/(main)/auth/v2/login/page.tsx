"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { APP_CONFIG } from "@/config/app-config";
import { LoginForm } from "../../_components/login-form";
import { GoogleButton } from "../../_components/social-auth/google-button";

export default function LoginV2() {
  const t = useTranslations("auth.login");
  const tV2 = useTranslations("auth.v2");

  return (
    <>
      <div className="mx-auto flex w-full flex-col justify-center space-y-8 sm:w-[350px]">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-medium">{t("heading")}</h1>
          <p className="text-muted-foreground text-sm">{t("description")}</p>
        </div>
        <div className="space-y-4">
          <LoginForm />
        </div>
      </div>

      <div className="absolute top-5 flex w-full justify-end px-10">
        <div className="text-muted-foreground text-sm">
         <Link className="text-foreground underline" href="register">
            {t("forgotOrActivate")}&nbsp;
          </Link>
          <span className="text-foreground font-normal">?</span>
        </div>
      </div>

      <div className="absolute bottom-5 flex w-full justify-between px-10">
        <div className="text-sm">{APP_CONFIG.copyright}</div>
        <div className="flex items-center gap-1 text-sm">
          <Globe className="text-muted-foreground size-4" />
          {tV2("langCode")}
        </div>
      </div>
    </>
  );
}

