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
import { useEffect, useState } from "react";
import { loginAPI, fetchWhitelabelConfig, getUserAccessPermissions } from "../services";

const FormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  remember: z.boolean().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  });

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    console.log("🔐 Starting login process...");
    try {
      const result = await loginAPI(data);
      const response = result.data;
      console.log("📦 Login response:", response);

      if (response.status && response.data?.[0]?.access_token) {
        console.log("✅ Login successful, storing token and user data");
        const accessToken = response.data[0].access_token;
        const loginData = response.data[0];
        const hostname = window.location.hostname;
        
        localStorage.setItem("token", accessToken);
        localStorage.setItem("user", JSON.stringify(loginData.personal_info));
        
        // Store access token in cookies for cross-domain/subdomain access
        document.cookie = `access_token=${accessToken}; path=/; domain=.${hostname}; secure; samesite=strict`;
        
        // Store client_info in cookies
        if (loginData.client_info) {
          document.cookie = `client_info=${encodeURIComponent(JSON.stringify(loginData.client_info))}; path=/; domain=.${hostname}; secure; samesite=strict`;
        }
        
        // Store is_customer_trail_expired as trialExpired in cookies
        if (loginData.is_customer_trail_expired !== undefined) {
          document.cookie = `trialExpired=${loginData.is_customer_trail_expired}; path=/; domain=.${hostname}; secure; samesite=strict`;
        }
        
        // Fetch user access permissions to get additional fields for cookies
        try {
          const permissionsResponse = await getUserAccessPermissions(accessToken);
          if (permissionsResponse.status && permissionsResponse.data?.[0]) {
            const permissions = permissionsResponse.data[0];
            
            // Store inventory_third_party_sync as inv_third_party_sync
            if (permissions.inventory_third_party_sync !== undefined) {
              document.cookie = `inv_third_party_sync=${permissions.inventory_third_party_sync}; path=/; domain=.${hostname}; secure; samesite=strict`;
            }
            
            // Store show_location_fields
            if (permissions.show_location_fields !== undefined) {
              document.cookie = `show_location_fields=${permissions.show_location_fields}; path=/; domain=.${hostname}; secure; samesite=strict`;
            }
            
            // Store godeskless_calendar
            if (permissions.godeskless_calendar !== undefined) {
              document.cookie = `godeskless_calendar=${permissions.godeskless_calendar}; path=/; domain=.${hostname}; secure; samesite=strict`;
            }
            
            // Store godeskless_tracking
            if (permissions.godeskless_tracking !== undefined) {
              document.cookie = `godeskless_tracking=${permissions.godeskless_tracking}; path=/; domain=.${hostname}; secure; samesite=strict`;
            }
            
            // Store cust_using_snaphelp_app
            if (permissions.cust_using_snaphelp_app !== undefined) {
              document.cookie = `cust_using_snaphelp_app=${permissions.cust_using_snaphelp_app}; path=/; domain=.${hostname}; secure; samesite=strict`;
            }
          }
        } catch (permErr) {
          console.warn("Could not fetch user permissions for additional cookie data:", permErr);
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
        toast.success(`Welcome, ${response.data[0].personal_info.full_name || data.email}!`, {
          description: "You have successfully logged in. Redirecting to your dashboard...",
        });
        router.push("/core/dashboard");
      } else {
        let errorMsg = "Invalid credentials or server error.";
        if (result.status === 200 && response.error?.msg) {
          errorMsg = response.error.msg;
        }
        toast.error("Login failed", { description: errorMsg });
      }
    } catch (err) {
      console.error("💥 Login error:", err);
      toast.error("Login failed", { description: err instanceof Error ? err.message : "Unknown error" });
    }
  };

  // Whitelabel state and effect
  const [whitelabel, setWhitelabel] = useState<any>(null);
  useEffect(() => {
    const stored = sessionStorage.getItem('whitelabel');
    if (stored) {
      setWhitelabel(JSON.parse(stored));
    } else {
      fetchWhitelabelConfig('admin').then(data => {
        if (data) {
          sessionStorage.setItem('whitelabel', JSON.stringify(data));
          setWhitelabel(data);
        }
      }).catch(() => {
        setWhitelabel(null);
      });
    }
  }, []);

  return (
    <Form {...form}>
      {/* <div className="flex flex-col items-center mb-6">
        {whitelabel?.admin_files?.find((f: any) => f.type === 'login_logo_image') ? (
          <img
            src={whitelabel.admin_files.find((f: any) => f.type === 'login_logo_image').link}
            alt={whitelabel.company_name + ' logo'}
            className="h-12 mb-2"
          />
        ) : (
          <span className="font-bold text-2xl mb-2">FieldLink CRM</span>
        )} 
      </div> */}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" {...field} />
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
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="remember"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center">
              <FormControl>
                <Checkbox
                  id="login-remember"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="size-4"
                />
              </FormControl>
              <FormLabel htmlFor="login-remember" className="text-muted-foreground ml-1 text-sm font-medium">
                Remember me for 30 days
              </FormLabel>
            </FormItem>
          )}
        />
        <Button className="w-full" type="submit">
          Login
        </Button>
      </form>
    </Form>
  );
}
