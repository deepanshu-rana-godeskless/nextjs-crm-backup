'use client';
import Link from "next/link";
import { Globe } from "lucide-react";
import { APP_CONFIG } from "@/config/app-config";
import { LoginForm } from "../../_components/login-form";
import { GoogleButton } from "../../_components/social-auth/google-button";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function LoginV2() {
  const searchParams = useSearchParams();
  const [showSessionMessage, setShowSessionMessage] = useState(false)
  useEffect(() => {
    const sessionExpired = searchParams.get("sessionExpired");

    if (sessionExpired === "true") {
      setShowSessionMessage(true);

      const timer = setTimeout(() => {
        setShowSessionMessage(false);
        window.history.replaceState({}, "", "/fieldlink/auth/v2/login");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [searchParams]);
  return (
    <>
      <div className="mx-auto flex w-full flex-col justify-center space-y-8 sm:w-[350px]">
        <div className="space-y-2 text-center">
          {showSessionMessage && (
            <div className="mb-4 rounded-md bg-red-100 border border-red-300 text-red-700 px-4 py-3 text-sm font-medium animate-fade-in">
              Session expired. Please login again.
            </div>
          )}
          <h1 className="text-3xl font-medium">Login to your account</h1>
          <p className="text-muted-foreground text-sm">Please enter your details to login.</p>
        </div>
        <div className="space-y-4">
          <LoginForm />
        </div>
      </div>

      <div className="absolute top-5 flex w-full justify-end px-10">
        <div className="text-muted-foreground text-sm">
         <Link className="text-foreground underline" href="register">
            Forgot password / Activate Account&nbsp;
          </Link>
          <span className="text-foreground font-normal">?</span>
        </div>
      </div>

      <div className="absolute bottom-5 flex w-full justify-between px-10">
        <div className="text-sm">{APP_CONFIG.copyright}</div>
        <div className="flex items-center gap-1 text-sm">
          <Globe className="text-muted-foreground size-4" />
          ENG
        </div>
      </div>
    </>
  );
}

