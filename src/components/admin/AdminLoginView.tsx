"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { ADMIN_EMAIL_RE, adminApiUrl, writeStoredAdminToken } from "./admin-session";

interface AdminLoginViewProps {
  onSuccess?: (user: { email: string; role?: "OWNER" | "ADMIN" | "EDITOR" }) => void;
}

export function AdminLoginView({ onSuccess }: AdminLoginViewProps) {
  const [loginEmail, setLoginEmail] = useState("admin@vaibhavsilks.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setLoginError("");

    const errs: Record<string, string> = {};
    if (!loginEmail.trim()) {
      errs.loginEmail = "Admin email address is required.";
    } else if (!ADMIN_EMAIL_RE.test(loginEmail.trim())) {
      errs.loginEmail = "Please enter a valid email address.";
    }
    if (!loginPassword) {
      errs.loginPassword = "Password is required.";
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      const res = await fetch(adminApiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
        signal: AbortSignal.timeout(10_000),
      });
      const contentType = res.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? ((await res.json()) as {
            success?: boolean;
            token?: string;
            error?: string;
            user?: { email: string; role?: "OWNER" | "ADMIN" | "EDITOR" };
          })
        : null;

      if (!res.ok || !data?.success || !data.token) {
        setLoginError(data?.error || "Invalid credentials.");
        return;
      }

      if (onSuccess && data.user) {
        onSuccess(data.user);
      }
      writeStoredAdminToken(data.token);
    } catch {
      setLoginError("Unable to reach Backend API server. Check that API port 4000 is running.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] bg-weave-grid px-4 py-12">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="border-b border-slate-100 bg-[#0A2540] px-8 py-6 text-white">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3 rounded-md bg-white px-3 py-1.5">
              <Image
                src="/brand/vaibhav-mark.svg"
                alt="Vaibhav Silks"
                width={30}
                height={22}
                unoptimized
                className="h-5 w-auto"
              />
              <Image
                src="/brand/vaibhav-silks-wordmark.svg"
                alt="Vaibhav Silks"
                width={108}
                height={12}
                unoptimized
                className="h-3 w-auto"
              />
            </div>
            <span className="rounded-sm bg-[#F5821F] px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              Enterprise CMS
            </span>
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight">Administrator Sign In</h1>
          <p className="mt-1 text-xs text-slate-300">
            Manage B2B enquiries, fabric specifications, multilingual content and SEO settings.
          </p>
        </div>

        <div className="p-8">
          {loginError ? (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ED1C24]" />
              <span>{loginError}</span>
            </div>
          ) : null}

          <form onSubmit={handleLogin} noValidate className="space-y-4">
            <div>
              <label htmlFor="loginEmail" className="mb-1.5 block text-xs font-semibold text-[#0A2540]">
                Admin Email Address
              </label>
              <input
                id="loginEmail"
                type="email"
                required
                placeholder="admin@vaibhavsilks.com"
                aria-invalid={Boolean(fieldErrors.loginEmail)}
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, loginEmail: "" }));
                }}
                className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0071BC] focus:ring-2 focus:ring-[#0071BC]/15 focus:outline-none${
                  fieldErrors.loginEmail ? " !border-[#ED1C24] !ring-[#ED1C24]/15" : ""
                }`}
              />
              {fieldErrors.loginEmail ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[#ED1C24]">
                  {fieldErrors.loginEmail}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="loginPassword" className="mb-1.5 block text-xs font-semibold text-[#0A2540]">
                Password
              </label>
              <div className="relative">
                <input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, loginPassword: "" }));
                  }}
                  autoComplete="current-password"
                  placeholder="Enter administrator password"
                  aria-invalid={Boolean(fieldErrors.loginPassword)}
                  className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 pe-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#0071BC] focus:ring-2 focus:ring-[#0071BC]/15 focus:outline-none${
                    fieldErrors.loginPassword ? " !border-[#ED1C24] !ring-[#ED1C24]/15" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 end-0 flex cursor-pointer items-center px-3 text-slate-400 transition-colors hover:text-[#0A2540]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.loginPassword ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[#ED1C24]">
                  {fieldErrors.loginPassword}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A2540] py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0071BC] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Shield className="h-4 w-4" />
              )}
              <span>{submitting ? "Signing In..." : "Sign In to Portal"}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0071BC] hover:underline"
            >
              <span>← Return to Vaibhav Silks Storefront</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
