
"use client";

import React from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { APP_CONFIG } from "@/config/app-config";
import { RegisterForm } from "../../_components/register-form";
export default function RegisterV2() {
  const [mode, setMode] = React.useState<'forgot' | 'activate'>('forgot');

  const heading = mode === 'forgot' ? 'Forgot your password?' : 'Activate your account';
  const subtext = mode === 'forgot'
    ? 'Enter your email to receive a reset link.'
    : 'Enter your email to activate your account.';

  return (
    <>
      <div className="flex w-full flex-col items-center justify-center px-4 py-8 sm:w-[400px] mx-auto">
        <div className="w-full flex flex-col items-center">
          {/* Switch Selector */}
          <div className="flex items-center justify-center gap-6 w-full mt-2 mb-8">
            <span className={`text-base ${mode === 'forgot' ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>Forgot Password</span>
            <div className="flex items-center">
              <RegisterForm.Switch checked={mode === "activate"} onCheckedChange={(checked) => setMode(checked ? "activate" : "forgot")}/>
            </div>
            <span className={`text-base ${mode === 'activate' ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>Activate Account</span>
          </div>
          {/* Heading & Subtext */}
          <div className="space-y-2 text-center w-full mb-8">
            <h1 className="text-3xl font-bold leading-tight">{heading}</h1>
            <p className="text-muted-foreground text-lg">{subtext}</p>
          </div>
          {/* Form */}
          <div className="w-full">
            <RegisterForm mode={mode} setMode={setMode} />
          </div>
        </div>
      </div>

      <div className="absolute top-5 flex w-full justify-end px-6 sm:px-10">
        <div className="text-muted-foreground text-sm">
          Already have an account?{" "}
          <Link className="underline text-foreground font-semibold" href="login">
            Login
          </Link>
        </div>
      </div>

      <div className="absolute bottom-5 flex w-full justify-between px-6 sm:px-10">
        <div className="text-sm">{APP_CONFIG.copyright}</div>
        <div className="flex items-center gap-1 text-sm">
          <Globe className="text-muted-foreground size-4" />
          ENG
        </div>
      </div>
    </>
  );
}

