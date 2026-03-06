"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SpinnerCustom } from "@/components/ui/spinner";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAPI, fetchWhitelabelConfig, getUserAccessPermissions, getStepsData } from "../services";
import { defaultDashboardServices } from "../../core/dashboard/services";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { storeUserRole, extractRoleFromLoginData, getDefaultDashboardRoute } from "@/lib/role-utils";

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
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  remember: z.boolean().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const EMAIL_MAX_LENGTH = 100;
  const PASSWORD_MAX_LENGTH = 64;
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    setLoading(true);
    console.log("🔐 Starting login process...");
    try {
      const result = await loginAPI(data);
      const response = result.data;
      console.log("📦 Login response:", response);

      if (response.status && response.data?.[0]?.access_token) {
        console.log("✅ Login successful, storing token and user data");
        const accessToken = response.data[0].access_token;
        const loginData = response.data[0];

        localStorage.setItem("token", accessToken);
        localStorage.setItem("user", JSON.stringify(loginData.personal_info));

        // Store user role for role-based navigation
        const userRole = extractRoleFromLoginData(loginData);
        storeUserRole(userRole);

        // Store all fields from Primary Login API Response (Screenshot 1)
        document.cookie = `access_token=${accessToken}; path=/; secure; samesite=strict`;

        if (loginData.client_info) {
          document.cookie = `clientInfo=${encodeURIComponent(JSON.stringify(loginData.client_info))}; path=/; secure; samesite=strict`;
        }

        if (loginData.personal_info) {
          document.cookie = `personal_info=${encodeURIComponent(JSON.stringify(loginData.personal_info))}; path=/; secure; samesite=strict`;
        }

        if (loginData.is_customer_trail_expired !== undefined) {
          document.cookie = `trialExpired=${loginData.is_customer_trail_expired}; path=/; secure; samesite=strict`;
        }

        if (loginData.login_id) {
          document.cookie = `login_id=${loginData.login_id}; path=/; secure; samesite=strict`;
        }

        if (loginData.language_code) {
          document.cookie = `language_code=${loginData.language_code}; path=/; secure; samesite=strict`;
        }

        if (loginData.field_agent_label) {
          document.cookie = `fieldAgentLabel=${loginData.field_agent_label}; path=/; secure; samesite=strict`;
        }

        if (loginData.timezone) {
          document.cookie = `timezone_name=${loginData.timezone}; path=/; secure; samesite=strict`;
          // Stage 1: Store incomplete selectedTz with name only
          const timezoneName = { name: loginData.timezone };
          document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify(timezoneName))}; path=/; secure; samesite=strict`;
        } else {
          // Stage 2: Auto-detect fallback when no timezone from login
          let detectedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          // Handle legacy Asia/Calcutta mapping
          detectedTimezone = detectedTimezone === 'Asia/Calcutta' ? 'Asia/Kolkata' : detectedTimezone;
          document.cookie = `timezone_code=${detectedTimezone}; path=/; secure; samesite=strict`;
          const timezoneCode = { code: detectedTimezone };
          document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify(timezoneCode))}; path=/; secure; samesite=strict`;
        }

        if (loginData.plan_config && loginData.plan_config.features) {
          document.cookie = `plansFeature=${encodeURIComponent(JSON.stringify(loginData.plan_config.features))}; path=/; secure; samesite=strict`;
        }

        if (loginData.plan_config) {
          document.cookie = `plansConfig=${encodeURIComponent(JSON.stringify(loginData.plan_config))}; path=/; secure; samesite=strict`;
        }

        if (loginData.snaphelp_whitelabel) {
          document.cookie = `snaphelpWhitelabel=${encodeURIComponent(JSON.stringify(loginData.snaphelp_whitelabel))}; path=/; secure; samesite=strict`;
        }

        if (loginData.trackhelp_greylabel) {
          document.cookie = `trackhelpGreylabel=${encodeURIComponent(JSON.stringify(loginData.trackhelp_greylabel))}; path=/; secure; samesite=strict`;
        }

        if (loginData.admin_white_label) {
          document.cookie = `adminGreylabel=${encodeURIComponent(JSON.stringify(loginData.admin_white_label))}; path=/; secure; samesite=strict`;
        }

        if (loginData.checklist_scr_cover_border_enabled) {
          document.cookie = `pdfWhiteLabel=${encodeURIComponent(JSON.stringify(loginData.checklist_scr_cover_border_enabled))}; path=/; secure; samesite=strict`;
        }

        if (loginData.css_crm) {
          document.cookie = `cssCrm=${encodeURIComponent(JSON.stringify(loginData.css_crm))}; path=/; secure; samesite=strict`;
        }

        if (loginData.payment_flow_config) {
          document.cookie = `payment_flow_config=${encodeURIComponent(JSON.stringify(loginData.payment_flow_config))}; path=/; secure; samesite=strict`;
        }

        if (loginData.payment_on) {
          document.cookie = `payment_on=${encodeURIComponent(JSON.stringify(loginData.payment_on))}; path=/; secure; samesite=strict`;
        }

        if (loginData.currency) {
          document.cookie = `currency=${encodeURIComponent(JSON.stringify(loginData.currency))}; path=/; secure; samesite=strict`;
        }

        if (loginData.custom_form_url) {
          document.cookie = `customFormUrl=${loginData.custom_form_url}; path=/; secure; samesite=strict`;
        }

        if (loginData.preferred_time_limit) {
          document.cookie = `preferred_time_limit=${loginData.preferred_time_limit}; path=/; secure; samesite=strict`;
        }

        if (loginData.show_location_fields) {
          document.cookie = `show_location_fields=${encodeURIComponent(JSON.stringify(loginData.show_location_fields))}; path=/; secure; samesite=strict`;
        }

        if (loginData.inventory_third_party_sync) {
          document.cookie = `inv_third_party_sync=${encodeURIComponent(JSON.stringify(loginData.inventory_third_party_sync))}; path=/; secure; samesite=strict`;
        }

        if (loginData.cust_using_snaphelp_app) {
          document.cookie = `cust_using_snaphelp_app=${encodeURIComponent(JSON.stringify(loginData.cust_using_snaphelp_app))}; path=/; secure; samesite=strict`;
        }

        if (loginData.css_crm) {
          document.cookie = `cssCrm=${encodeURIComponent(JSON.stringify(loginData.css_crm))}; path=/; secure; samesite=strict`;
        }

        // Fetch user access permissions to get additional fields for cookies (Screenshot 2)
        try {
          const permissionsResponse = await getUserAccessPermissions(accessToken);
          if (permissionsResponse.status && permissionsResponse.data?.[0]) {
            const permissions = permissionsResponse.data[0];

            // Store all boolean permission fields
            if (permissions.is_user_allowed !== undefined) {
              document.cookie = `is_user_allowed=${permissions.is_user_allowed}; path=/; secure; samesite=strict`;
            }

            if (permissions.is_customer_trail_expired !== undefined) {
              document.cookie = `trialExpired=${permissions.is_customer_trail_expired}; path=/; secure; samesite=strict`;
            }

            if (permissions.godeskless_calendar !== undefined) {
              document.cookie = `godeskless_calendar=${encodeURIComponent(JSON.stringify(permissions.godeskless_calendar))}; path=/; secure; samesite=strict`;
            }

            if (permissions.godeskless_tracking !== undefined) {
              document.cookie = `godeskless_tracking=${encodeURIComponent(JSON.stringify(permissions.godeskless_tracking))}; path=/; secure; samesite=strict`;
            }

            if (permissions.is_asset_allowed !== undefined) {
              document.cookie = `is_asset_allowed=${permissions.is_asset_allowed}; path=/; secure; samesite=strict`;
            }

            if (permissions.is_groups_allowed !== undefined) {
              document.cookie = `is_groups_allowed=${permissions.is_groups_allowed}; path=/; secure; samesite=strict`;
            }

            if (permissions.is_requestor_allowed !== undefined) {
              document.cookie = `is_requestor_allowed=${permissions.is_requestor_allowed}; path=/; secure; samesite=strict`;
            }

            if (permissions.is_roles_allowed !== undefined) {
              document.cookie = `is_roles_allowed=${permissions.is_roles_allowed}; path=/; secure; samesite=strict`;
            }

            if (permissions.inventory_third_party_sync !== undefined) {
              document.cookie = `inv_third_party_sync=${encodeURIComponent(JSON.stringify(permissions.inventory_third_party_sync))}; path=/; secure; samesite=strict`;
            }
          }
        } catch (permErr) {
          console.warn("Could not fetch user permissions for additional cookie data:", permErr);
        }

        // Fetch steps status data (Screenshot 3)
        try {
          const stepsResponse = await getStepsData(accessToken);
          if (stepsResponse.status && stepsResponse.data) {
            const steps = stepsResponse.data;

            if (steps.current_step !== undefined) {
              document.cookie = `current_step=${steps.current_step}; path=/; secure; samesite=strict`;
            }

            if (steps.pending_step !== undefined) {
              document.cookie = `pending_steps=${encodeURIComponent(JSON.stringify(steps.pending_step))}; path=/; secure; samesite=strict`;
            }

            // Store pending_step array length as pending_step_count
            if (steps.pending_step && Array.isArray(steps.pending_step)) {
              document.cookie = `pending_step_count=${encodeURIComponent(JSON.stringify({ length: steps.pending_step.length }))}; path=/; secure; samesite=strict`;
            }
          }
        } catch (stepsErr) {
          console.warn("Could not fetch steps data for additional cookie data:", stepsErr);
        }

        // Fetch timezone data to match timezone name with timezone code
        try {
          const timezoneResponse = await defaultDashboardServices.getTimezones(accessToken);
          if (timezoneResponse.status && timezoneResponse.data && loginData.timezone) {
            const timezones = timezoneResponse.data;
            const currentTimezoneName = loginData.timezone; // e.g., "Kolkata"

            // Find matching timezone by name
            const matchingTimezone = timezones.find((tz: any) => tz.name === currentTimezoneName);
            if (matchingTimezone) {
              // Store timezone code in cookie (e.g., "Asia/Kolkata")
              document.cookie = `timezone_code=${matchingTimezone.code}; path=/; secure; samesite=strict`;
              // Stage 3: Store complete selectedTz object with both name and code
              document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify(matchingTimezone))}; path=/; secure; samesite=strict`;
              console.log(`✅ Timezone matched: "${currentTimezoneName}" → "${matchingTimezone.code}"`);

              // Calculate timezone offset
              try {
                const current = new Date();
                current.setMilliseconds(0);

                // Get browser's timezone offset (in hours, inverted)
                const currentOffset = current.getTimezoneOffset() / 60 * -1;

                // Convert current time to selected timezone
                const newTime = current.toLocaleString("en-US", { timeZone: matchingTimezone.code });
                const newTimeFormat = new Date(newTime);

                // Calculate difference in hours
                const diffHrs = (newTimeFormat.getTime() - current.getTime()) / 1000 / 60 / 60 * -1;

                // Final offset difference
                const offsetDiff = currentOffset - diffHrs;

                // Save with proper sign
                let timezoneOffsetValue = `+${offsetDiff}`;
                if (offsetDiff < 0) {
                  timezoneOffsetValue = `${offsetDiff}`;
                }

                document.cookie = `timezoneOffset=${timezoneOffsetValue}; path=/; secure; samesite=strict`;
                console.log(`✅ Timezone offset calculated: ${timezoneOffsetValue}`);
              } catch (offsetErr) {
                console.warn("Could not calculate timezone offset:", offsetErr);
              }
            } else {
              console.warn(`⚠️ No timezone match found for: "${currentTimezoneName}"`);
            }
          }
        } catch (timezoneErr) {
          console.warn("Could not fetch timezone data for matching:", timezoneErr);
        }
        // Store client_info (contains crm_type) in localStorage if present
        if (response.data[0]?.client_info) {
          localStorage.setItem("client_info", JSON.stringify(response.data[0].client_info));
        }
        // Store timezone in sessionStorage if present
        if (response.data[0]?.timezone) {
          sessionStorage.setItem("timezone", response.data[0].timezone);
        }
        // Store payment_flow_config and payment_on in localStorage
        if (response.data[0]?.payment_flow_config !== undefined) {
          localStorage.setItem("payment_flow_config", JSON.stringify(response.data[0].payment_flow_config));
        }
        if (response.data[0]?.payment_on !== undefined) {
          localStorage.setItem("payment_on", response.data[0].payment_on);
        }
        toastSuccess(`Welcome, ${response.data[0].personal_info.full_name || data.email}!`, <span className="text-foreground">
          You have successfully logged in. Redirecting to your dashboard...
        </span>);
        router.push(getDefaultDashboardRoute());
      } else {
        let errorMsg = "Invalid credentials or server error.";
        if (result.status === 200 && response.error?.msg) {
          errorMsg = response.error.msg;
        }
        toastError(
          "Login failed", <span className="text-foreground">{errorMsg}</span>);
      }
    } catch (err: any) {
      let userMessage = "Unknown error. Please try again.";

      const isNetworkError =
        err?.message?.toLowerCase().includes("fetch") ||
        err?.message?.toLowerCase().includes("network") ||
        (typeof navigator !== "undefined" && !navigator.onLine);

      if (isNetworkError) {
        userMessage = "No worries — it’s just a connection issue. Please check your internet and try again.";
      } else if (err?.message) {
        userMessage = err.message;
      }

      console.error("💥 Login error:", err);

      toastError("Login failed", <span className="text-foreground">{userMessage}</span>);
    } finally {
      setLoading(false);
    }
  };

  const applyAdminWhiteLabel = (data: any) => {
    if (data.admin_white_label) {
      if (data.company_name)
        document.title = data.company_name;
      const adminHeaderImg = data.admin_files.find((o: any) => o.type === 'admin_header_image')?.link ?? '';
      if (adminHeaderImg) {
        const favicon = document.querySelector("link[rel~='icon']");
        favicon?.setAttribute('href', adminHeaderImg);
      }
    }
  }

  // Whitelabel state and effect
  const [whitelabel, setWhitelabel] = useState<any>(null);
  useEffect(() => {
    const stored = sessionStorage.getItem('whitelabel');
    if (stored) {
      setWhitelabel(JSON.parse(stored));
      applyAdminWhiteLabel(JSON.parse(stored));
    } else {
      fetchWhitelabelConfig('admin').then(data => {
        if (data) {
          sessionStorage.setItem('whitelabel', JSON.stringify(data));
          setWhitelabel(data);
          applyAdminWhiteLabel(data);
        }
      }).catch(() => {
        setWhitelabel(null);
      });
    }
  }, []);

  return (
    <Form {...form}>
      <div className="flex flex-col items-center mb-6">
        {whitelabel?.admin_files?.find((f: any) => f.type === 'login_logo_image') ? (
          <img
            src={whitelabel.admin_files.find((f: any) => f.type === 'login_logo_image').link}
            alt={whitelabel.company_name + ' logo'}
            className="h-12 mb-2"
          />
        ) : (
          <span className="font-bold text-2xl mb-2">FieldLink CRM</span>
        )}
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  maxLength={EMAIL_MAX_LENGTH + 1}
                  value={field.value}
                  onChange={e => {
                    const value = e.target.value;
                    if (value.length > EMAIL_MAX_LENGTH) {
                      toastError(`Email cannot exceed ${EMAIL_MAX_LENGTH} characters.`);
                      return;
                    }
                    // Only show toast if input contains '@' and is not valid
                    if (value && value.includes('@') && !isCustomEmailValid(value)) {
                      field.onChange(value);
                      toastError("Invalid email format.");
                      return;
                    }
                    field.onChange(value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    maxLength={PASSWORD_MAX_LENGTH + 1}
                    value={field.value}
                    onChange={e => {
                      const value = e.target.value;
                      if (value.length <= PASSWORD_MAX_LENGTH) {
                        field.onChange(value);
                        return;
                      }
                      toastError(`Password cannot exceed ${PASSWORD_MAX_LENGTH} characters.`);
                    }}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />

                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="text-xs text-muted-foreground text-center mb-2">
          By clicking sign in, you agree to our{" "}
          <a
            href="https://godeskless.com/termsofuse/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-primary hover:text-primary/80"
          >
            Terms & Conditions
          </a>{" "}
          and{" "}
          <a
            href="https://godeskless.com/privacy-policy/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-primary hover:text-primary/80"
          >
            Privacy Policy
          </a>
        </p>
        <Button className="w-full" type="submit" disabled={loading}>
          {loading ? (
            <span className="flex items-center justify-center h-6 gap-2">
              <SpinnerCustom className="text-secondary size-5" />
              Logging In...
            </span>
          ) : (
            "Login"
          )}
        </Button>
      </form>
    </Form>
  );
}

