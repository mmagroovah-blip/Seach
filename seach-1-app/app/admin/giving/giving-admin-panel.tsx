"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Check,
  LoaderCircle,
  LogOut,
  Save,
  ShieldAlert,
} from "lucide-react";
import {
  EMPTY_GIVING_SETTINGS,
  parseGivingSettings,
  type EditableGivingSettings,
  type GivingSettings,
} from "@/lib/giving-settings";
import { createClient } from "@/utils/supabase/client";

type PageState =
  | "loading"
  | "unconfigured"
  | "signed-out"
  | "checking"
  | "not-admin"
  | "ready"
  | "error";

type Message = {
  type: "success" | "error";
  text: string;
};

const fields: Array<{
  key: keyof EditableGivingSettings;
  label: string;
  type?: "url";
  placeholder?: string;
}> = [
  { key: "bank_name", label: "Bank name", placeholder: "e.g. Your bank" },
  { key: "account_name", label: "Account name" },
  { key: "account_number", label: "Account number" },
  { key: "account_type", label: "Account type" },
  { key: "branch_code", label: "Branch code" },
  { key: "reference", label: "Payment reference" },
  {
    key: "snapscan_qr_url",
    label: "SnapScan QR image URL",
    type: "url",
    placeholder: "https://...",
  },
  {
    key: "zapper_qr_url",
    label: "Zapper QR image URL",
    type: "url",
    placeholder: "https://...",
  },
  {
    key: "payfast_url",
    label: "PayFast payment URL",
    type: "url",
    placeholder: "https://...",
  },
];

function toEditableSettings(settings: GivingSettings): EditableGivingSettings {
  return {
    bank_name: settings.bank_name,
    account_name: settings.account_name,
    account_number: settings.account_number,
    account_type: settings.account_type,
    branch_code: settings.branch_code,
    reference: settings.reference,
    snapscan_qr_url: settings.snapscan_qr_url,
    zapper_qr_url: settings.zapper_qr_url,
    payfast_url: settings.payfast_url,
  };
}

function isHttpsOrEmpty(value: string) {
  if (!value) {
    return true;
  }

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default function GivingAdminPanel() {
  const supabase = useMemo(() => createClient(), []);
  const [pageState, setPageState] = useState<PageState>("loading");
  const [settings, setSettings] =
    useState<EditableGivingSettings>(EMPTY_GIVING_SETTINGS);
  const [updatedAt, setUpdatedAt] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [message, setMessage] = useState<Message | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadAdminSettings = useCallback(
    async (userId: string) => {
      if (!supabase) {
        setPageState("unconfigured");
        return;
      }

      setPageState("checking");
      setMessage(null);

      const { data: admin, error: adminError } = await supabase
        .from("giving_admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

      if (adminError) {
        console.error("Could not verify giving administrator access.", adminError);
        setMessage({
          type: "error",
          text: "Admin access could not be verified. Check the Supabase setup.",
        });
        setPageState("error");
        return;
      }

      if (!admin) {
        setPageState("not-admin");
        return;
      }

      const { data, error } = await supabase
        .from("giving_settings")
        .select("*")
        .eq("id", true)
        .maybeSingle();

      if (error) {
        console.error("Could not load giving settings for administration.", error);
        setMessage({
          type: "error",
          text: "Giving settings could not be loaded. Check the database migration.",
        });
        setPageState("error");
        return;
      }

      const parsed = parseGivingSettings(data);
      if (!parsed) {
        setMessage({
          type: "error",
          text: "The giving settings row is missing or has an invalid format.",
        });
        setPageState("error");
        return;
      }

      setSettings(toEditableSettings(parsed));
      setUpdatedAt(parsed.updated_at);
      setPageState("ready");
    },
    [supabase],
  );

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!supabase) {
        setPageState("unconfigured");
        return;
      }

      try {
        const { data, error } = await supabase.auth.getSession();
        if (!active) {
          return;
        }

        if (error) {
          console.error("Could not restore the giving admin session.", error);
          setMessage({
            type: "error",
            text: "Your session could not be checked. Please sign in again.",
          });
          setPageState("error");
          return;
        }

        const session = data.session;
        if (!session) {
          setPageState("signed-out");
          return;
        }

        setAdminEmail(session.user.email ?? "");
        await loadAdminSettings(session.user.id);
      } catch (error) {
        if (!active) {
          return;
        }

        console.error("Unexpected error restoring the giving admin session.", error);
        setMessage({
          type: "error",
          text: "Your session could not be checked. Please sign in again.",
        });
        setPageState("error");
      }
    }

    void restoreSession();
    return () => {
      active = false;
    };
  }, [loadAdminSettings, supabase]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setPageState("unconfigured");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setIsSigningIn(true);
    setMessage(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Giving administrator sign-in failed.", error);
        setMessage({
          type: "error",
          text: "Sign-in failed. Check your email and password.",
        });
        return;
      }

      setAdminEmail(data.user.email ?? email);
      await loadAdminSettings(data.user.id);
    } catch (error) {
      console.error("Unexpected error during giving administrator sign-in.", error);
      setMessage({
        type: "error",
        text: "Sign-in is unavailable right now. Please try again.",
      });
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setPageState("unconfigured");
      return;
    }

    if (
      !isHttpsOrEmpty(settings.snapscan_qr_url) ||
      !isHttpsOrEmpty(settings.zapper_qr_url) ||
      !isHttpsOrEmpty(settings.payfast_url)
    ) {
      setMessage({
        type: "error",
        text: "QR code and PayFast links must use secure HTTPS URLs.",
      });
      return;
    }

    setIsSaving(true);
    setMessage(null);
    try {
      const { data, error } = await supabase
        .from("giving_settings")
        .update(settings)
        .eq("id", true)
        .select("*")
        .maybeSingle();

      if (error) {
        console.error("Failed to save giving settings.", error);
        setMessage({
          type: "error",
          text: "Your changes could not be saved. Check your admin access and try again.",
        });
        return;
      }

      const parsed = parseGivingSettings(data);
      if (!parsed) {
        setMessage({
          type: "error",
          text: "No settings were updated. Confirm admin access and the Supabase migration.",
        });
        return;
      }

      setSettings(toEditableSettings(parsed));
      setUpdatedAt(parsed.updated_at);
      setMessage({ type: "success", text: "Giving details have been updated." });
    } catch (error) {
      console.error("Unexpected error while saving giving settings.", error);
      setMessage({
        type: "error",
        text: "Your changes could not be saved. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) {
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Giving administrator sign-out failed.", error);
        setMessage({
          type: "error",
          text: "You could not be signed out. Please close this browser tab.",
        });
        return;
      }

      setAdminEmail("");
      setSettings(EMPTY_GIVING_SETTINGS);
      setUpdatedAt("");
      setMessage(null);
      setPageState("signed-out");
    } catch (error) {
      console.error("Unexpected error during giving administrator sign-out.", error);
      setMessage({
        type: "error",
        text: "You could not be signed out. Please close this browser tab.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f6f2] px-4 py-8 text-[#17243a] sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a]">
              Seach Apostolic Church
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Giving settings
            </h1>
          </div>
          <Link
            href="/giving"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Public page
          </Link>
        </div>

        {pageState === "loading" || pageState === "checking" ? (
          <section className="flex items-center gap-3 rounded-3xl border border-[#e7e4dc] bg-white p-6 text-sm text-slate-600">
            <LoaderCircle
              size={18}
              className="animate-spin text-[#1e3a8a]"
              aria-hidden="true"
            />
            {pageState === "checking"
              ? "Checking administrator access..."
              : "Loading..."}
          </section>
        ) : null}

        {pageState === "unconfigured" ? (
          <section
            role="alert"
            className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8"
          >
            <ShieldAlert size={24} className="text-amber-700" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold">Supabase is not configured</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to
              enable giving administration.
            </p>
          </section>
        ) : null}

        {pageState === "signed-out" ? (
          <section className="rounded-3xl border border-[#e7e4dc] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Admin sign in</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in with an authorized church administrator account.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2 block text-sm font-semibold"
                >
                  Email
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  className="w-full rounded-2xl border border-[#dcdde2] px-4 py-3 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-2 block text-sm font-semibold"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-2xl border border-[#dcdde2] px-4 py-3 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
                />
              </div>
              {message ? (
                <p
                  role="alert"
                  className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  {message.text}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={isSigningIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {isSigningIn ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Signing in
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          </section>
        ) : null}

        {pageState === "not-admin" ? (
          <section
            role="alert"
            className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8"
          >
            <ShieldAlert size={24} className="text-amber-700" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-semibold">Admin access required</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This account is not authorized to edit giving details. Ask the
              Supabase project owner to add your user to the giving admins
              allowlist.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          </section>
        ) : null}

        {pageState === "error" ? (
          <section
            role="alert"
            className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8"
          >
            <h2 className="font-semibold">Giving settings unavailable</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {message?.text ??
                "The admin settings could not be loaded. Please try again."}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          </section>
        ) : null}

        {pageState === "ready" ? (
          <section className="rounded-3xl border border-[#e7e4dc] bg-white p-6 sm:p-8">
            <div className="mb-6 flex flex-col gap-3 border-b border-[#e7e4dc] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Payment details</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Signed in as {adminEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#1e3a8a] transition hover:text-[#172f73] sm:self-auto"
              >
                <LogOut size={16} aria-hidden="true" />
                Sign out
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleSave}>
              {fields.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={field.key}
                    className="mb-2 block text-sm font-semibold"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.key}
                    name={field.key}
                    type={field.type ?? "text"}
                    value={settings[field.key]}
                    placeholder={field.placeholder}
                    maxLength={field.type === "url" ? 2048 : 500}
                    onChange={(event) => {
                      setSettings((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }));
                    }}
                    className="w-full rounded-2xl border border-[#dcdde2] px-4 py-3 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
                  />
                </div>
              ))}

              {message ? (
                <p
                  role={message.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                  className={`rounded-2xl px-4 py-3 text-sm ${
                    message.type === "success"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-rose-50 text-rose-800"
                  }`}
                >
                  {message.type === "success" ? (
                    <Check size={16} className="mr-2 inline" aria-hidden="true" />
                  ) : null}
                  {message.text}
                </p>
              ) : null}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSaving ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Saving
                    </>
                  ) : (
                    <>
                      <Save size={16} aria-hidden="true" />
                      Save giving details
                    </>
                  )}
                </button>
                {updatedAt ? (
                  <span className="text-xs text-slate-500">
                    Last saved{" "}
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(updatedAt))}
                  </span>
                ) : null}
              </div>
            </form>
          </section>
        ) : null}
      </div>
    </main>
  );
}
