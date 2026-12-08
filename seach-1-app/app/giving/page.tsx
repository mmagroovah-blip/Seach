"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  Banknote,
  QrCode,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import CopyAccountNumber from "./copy-account-number";
import { parseGivingSettings, type GivingSettings } from "@/lib/giving-settings";

type GivingResult = {
  settings: GivingSettings | null;
  error: string | null;
};

async function fetchGivingSettings(): Promise<GivingResult> {
  const supabase = createClient();
  if (!supabase) {
    return {
      settings: null,
      error:
        "Giving details are not connected yet. Please contact the church office.",
    };
  }

  const { data, error } = await supabase
    .from("giving_settings")
    .select("*")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch public giving settings.", error);
    return {
      settings: null,
      error: "Giving details could not be loaded. Please try again later.",
    };
  }

  const settings = parseGivingSettings(data);
  if (!settings) {
    console.error("The giving settings row is missing or malformed.");
    return {
      settings: null,
      error:
        "Giving details are not available yet. Please contact the church office.",
    };
  }

  return { settings, error: null };
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#e7e4dc] py-3 last:border-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="break-all text-right text-sm font-semibold text-[#17243a]">
        {value || "Not set yet"}
      </dd>
    </div>
  );
}

function QrPaymentCard({
  provider,
  imageUrl,
}: {
  provider: "SnapScan" | "Zapper";
  imageUrl: string;
}) {
  const safeImageUrl = imageUrl && isHttpsUrl(imageUrl) ? imageUrl : "";

  return (
    <article className="flex flex-col items-center rounded-3xl border border-[#e7e4dc] bg-white p-5 text-center sm:p-6">
      <h3 className="text-lg font-semibold">{provider}</h3>
      {safeImageUrl ? (
        <Image
          src={safeImageUrl}
          alt={`${provider} payment QR code`}
          width={220}
          height={220}
          unoptimized
          className="mt-4 size-48 rounded-2xl border border-[#e7e4dc] object-contain p-2"
        />
      ) : (
        <div className="mt-4 flex size-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d9dce5] bg-[#f7f6f2] text-slate-500">
          <QrCode size={42} strokeWidth={1.4} aria-hidden="true" />
          <span className="mt-3 text-sm font-medium">QR code coming soon</span>
        </div>
      )}
      <p className="mt-4 text-sm leading-6 text-slate-500">
        Scan with your {provider} app to give.
      </p>
    </article>
  );
}

function GivingPageContent() {
  const [result, setResult] = useState<GivingResult>({
    settings: null,
    error: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const nextResult = await fetchGivingSettings();
        if (active) {
          setResult(nextResult);
        }
      } catch (error) {
        console.error("Unexpected error loading public giving settings.", error);
        if (active) {
          setResult({
            settings: null,
            error: "Giving details could not be loaded. Please try again later.",
          });
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  if (isLoading) {
    return <GivingPageLoading />;
  }

  const { settings, error } = result;
  const payfastUrl =
    settings?.payfast_url && isHttpsUrl(settings.payfast_url)
      ? settings.payfast_url
      : "";

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#17243a]">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-12">
        <section className="mb-8 rounded-[1.75rem] bg-[#1e3a8a] px-6 py-8 text-white shadow-lg shadow-blue-950/10 sm:mb-10 sm:px-10 sm:py-11">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
            <Banknote size={16} aria-hidden="true" />
            Giving &amp; tithes
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Thank you for giving
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
            Your generosity helps Seach Apostolic Church serve our community
            and continue its ministry.
          </p>
        </section>

        {error ? (
          <section
            role="alert"
            className="mb-8 flex items-start gap-4 rounded-3xl border border-amber-200 bg-white p-5 sm:p-6"
          >
            <TriangleAlert
              className="mt-0.5 shrink-0 text-amber-700"
              size={22}
              aria-hidden="true"
            />
            <div>
              <h2 className="font-semibold">Giving details are unavailable</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">{error}</p>
            </div>
          </section>
        ) : null}

        {settings ? (
          <>
            <section className="rounded-3xl border border-[#e7e4dc] bg-white p-5 shadow-sm shadow-slate-900/[0.03] sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1e3a8a]">
                    Electronic funds transfer
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    Bank transfer
                  </h2>
                </div>
                <CopyAccountNumber
                  accountNumber={settings.account_number}
                />
              </div>

              <dl className="mt-5 grid gap-x-10 sm:grid-cols-2">
                <DetailRow label="Bank" value={settings.bank_name} />
                <DetailRow label="Account name" value={settings.account_name} />
                <DetailRow
                  label="Account number"
                  value={settings.account_number}
                />
                <DetailRow label="Account type" value={settings.account_type} />
                <DetailRow label="Branch code" value={settings.branch_code} />
                <DetailRow label="Payment reference" value={settings.reference} />
              </dl>
              <p className="mt-5 flex items-start gap-2 rounded-2xl bg-[#f7f6f2] px-4 py-3 text-sm leading-6 text-slate-600">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-[#1e3a8a]"
                  aria-hidden="true"
                />
                Please use the payment reference above so we can identify your
                gift.
              </p>
            </section>

            <section className="mt-10">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1e3a8a]">
                  Other ways to give
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Give with your phone
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <QrPaymentCard
                  provider="SnapScan"
                  imageUrl={settings.snapscan_qr_url}
                />
                <QrPaymentCard
                  provider="Zapper"
                  imageUrl={settings.zapper_qr_url}
                />
              </div>

              <div className="mt-4 flex flex-col gap-4 rounded-3xl border border-[#e7e4dc] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                  <h3 className="font-semibold">PayFast</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Give securely online using PayFast.
                  </p>
                </div>
                {payfastUrl ? (
                  <a
                    href={payfastUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73]"
                  >
                    Give with PayFast{" "}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-sm font-medium text-slate-500">
                    PayFast link coming soon
                  </span>
                )}
              </div>
            </section>

            {settings.updated_at ? (
              <p className="mt-6 text-right text-xs text-slate-500">
                Details updated{" "}
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeZone: "UTC",
                }).format(new Date(settings.updated_at))}
              </p>
            ) : null}
          </>
        ) : null}

        <footer className="mt-12 border-t border-[#e7e4dc] pt-6 text-center text-sm text-slate-500">
          If you have questions about giving, please contact the church office.
        </footer>
      </div>
    </main>
  );
}

function GivingPageLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#f7f6f2] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 h-10 w-64 rounded-full bg-[#e1e4eb]" />
        <div className="mb-8 h-48 rounded-[1.75rem] bg-[#dfe5f3] sm:mb-10" />
        <div className="h-80 rounded-3xl border border-[#e7e4dc] bg-white" />
      </div>
    </main>
  );
}

export default function GivingPage() {
  return <GivingPageContent />;
}
