import {
  CalendarDays,
  Megaphone,
  TriangleAlert,
} from "lucide-react";
import { connection } from "next/server";
import { createClient as createSupabaseServerClient } from "@/utils/supabase/server";

type Announcement = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
};

type AnnouncementResult = {
  announcements: Announcement[];
  error: string | null;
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

function parseAnnouncements(value: unknown): AnnouncementResult {
  if (!Array.isArray(value)) {
    return {
      announcements: [],
      error: "The announcements table returned data in an unexpected format.",
    };
  }

  const announcements: Announcement[] = [];

  for (const [index, item] of value.entries()) {
    if (!isRecord(item)) {
      return {
        announcements: [],
        error: "An announcement record could not be displayed.",
      };
    }

    const createdAt = readText(item, ["created_at"]);
    if (!createdAt || Number.isNaN(Date.parse(createdAt))) {
      return {
        announcements: [],
        error: "Announcement records need a valid created_at timestamp.",
      };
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

    announcements.push({ id, title, content, createdAt });
  }

  return { announcements, error: null };
}

async function fetchAnnouncements(): Promise<AnnouncementResult> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return {
      announcements: [],
      error:
        "Connect your Supabase project by setting NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch announcements from Supabase.", error);
    return {
      announcements: [],
      error: "We couldn't load announcements right now. Please try again soon.",
    };
  }

  const result = parseAnnouncements(data);
  if (result.error) {
    console.error("Supabase announcements have an unexpected record shape.", {
      error: result.error,
    });
  }

  return result;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function EventsPage() {
  await connection();
  const { announcements, error } = await fetchAnnouncements();

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#17243a]">
      <div className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-12">
        <section className="mb-8 rounded-[1.75rem] bg-[#1e3a8a] px-6 py-8 text-white shadow-lg shadow-blue-950/10 sm:mb-10 sm:px-10 sm:py-11">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
            <Megaphone size={15} aria-hidden="true" />
            Stay in the know
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
            Events &amp; announcements
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
            What&apos;s happening at Seach Apostolic Church. Find the latest
            updates and share in the life of our church community.
          </p>
        </section>

        {error ? (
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
            <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>
          </section>
        ) : announcements.length === 0 ? (
          <section className="rounded-3xl border border-[#e7e4dc] bg-white px-6 py-12 text-center sm:px-8">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e7ecfa] text-[#1e3a8a]">
              <CalendarDays size={24} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-lg font-semibold">No announcements yet</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Check back soon for the latest from our church community.
            </p>
          </section>
        ) : (
          <div className="space-y-4 sm:space-y-5">
            {announcements.map((announcement) => (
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
        )}
      </div>
    </main>
  );
}
