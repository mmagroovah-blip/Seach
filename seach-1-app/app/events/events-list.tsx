"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Megaphone,
  TriangleAlert,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type LoadState = {
  announcements: Announcement[];
  error: string | null;
  loading: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(record: Record<string, unknown>, fields: string[]) {
  for (const field of fields) {
    const value = record[field];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return null;
}

function parseAnnouncements(value: unknown): Announcement[] {
  if (!Array.isArray(value)) {
    throw new Error("The announcements table returned data in an unexpected format.");
  }

  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error("An announcement record could not be displayed.");
    }

    const createdAt = readText(item, ["event_date", "created_at"]);
    if (!createdAt || Number.isNaN(Date.parse(createdAt))) {
      throw new Error("Announcement records need a valid event date or created_at timestamp.");
    }

    const title =
      readText(item, ["title", "heading", "subject", "name"]) ??
      "Announcement";
    const content =
      readText(item, ["content", "body", "message", "description"]) ?? "";
    const id =
      typeof item.id === "string" || typeof item.id === "number"
        ? String(item.id)
        : `${createdAt}-${index}`;

    return { id, title, content, createdAt };
  });
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default function EventsList() {
  const [state, setState] = useState<LoadState>({
    announcements: [],
    error: null,
    loading: true,
  });

  useEffect(() => {
    let active = true;

    async function fetchAnnouncements() {
      const supabase = createClient();
      if (!supabase) {
        setState({
          announcements: [],
          error:
            "Connect your Supabase project by setting NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
          loading: false,
        });
        return;
      }

      try {
        const { data, error } = await supabase
          .from("announcements")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        if (active) {
          setState({
            announcements: parseAnnouncements(data),
            error: null,
            loading: false,
          });
        }
      } catch (error) {
        console.error("Failed to fetch announcements from Supabase.", error);
        if (active) {
          setState({
            announcements: [],
            error: "We couldn't load announcements right now. Please try again soon.",
            loading: false,
          });
        }
      }
    }

    void fetchAnnouncements();
    return () => {
      active = false;
    };
  }, []);

  if (state.loading) {
    return (
      <section
        aria-label="Loading announcements"
        className="space-y-4"
      >
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-3xl border border-[#e7e4dc] bg-white"
          />
        ))}
      </section>
    );
  }

  if (state.error) {
    return (
      <section
        role="alert"
        className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <TriangleAlert size={22} aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">
          Announcements are unavailable
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{state.error}</p>
      </section>
    );
  }

  if (state.announcements.length === 0) {
    return (
      <section className="rounded-3xl border border-[#e7e4dc] bg-white px-6 py-12 text-center sm:px-8">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e7ecfa] text-[#1e3a8a]">
          <CalendarDays size={24} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-lg font-semibold">No announcements yet</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Check back soon for the latest from our church community.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {state.announcements.map((announcement) => (
        <article
          key={announcement.id}
          className="rounded-3xl border border-[#e7e4dc] bg-white p-5 shadow-sm shadow-slate-900/[0.03] sm:p-7"
        >
          <div className="flex items-start gap-4 sm:gap-5">
            <span className="mt-1 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#e7ecfa] text-[#1e3a8a]">
              <Megaphone size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <time
                dateTime={announcement.createdAt}
                className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1e3a8a]"
              >
                {formatDate(announcement.createdAt)}
              </time>
              <h2 className="mt-2 break-words text-xl font-semibold tracking-tight sm:text-2xl">
                {announcement.title}
              </h2>
              {announcement.content ? (
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600 sm:text-base">
                  {announcement.content}
                </p>
              ) : null}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
