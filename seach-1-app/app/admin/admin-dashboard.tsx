"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { CalendarDays, LoaderCircle, LogOut, Megaphone, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

type Tab = "announcements" | "prayer-requests";
type BrowserSupabaseClient = NonNullable<ReturnType<typeof createClient>>;

type Announcement = {
  id: string | number;
  title: string;
  eventDate: string | null;
  content: string;
};

type PrayerRequest = {
  id: string | number;
  name: string;
  request: string;
  createdAt: string | null;
  isRead: boolean | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readId(value: unknown): string | number | null {
  if (typeof value === "string" && value.trim()) {
    return value;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  return null;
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
    throw new Error("The announcements table returned an unexpected response.");
  }

  return value.map((item) => {
    if (!isRecord(item)) {
      throw new Error("An announcement could not be displayed.");
    }

    const id = readId(item.id);
    const title = readText(item, ["title"]);
    if (id === null || !title) {
      throw new Error("An announcement is missing its ID or title.");
    }

    return {
      id,
      title,
      eventDate: readText(item, ["event_date"]),
      content: typeof item.content === "string" ? item.content : "",
    };
  });
}

function parsePrayerRequests(value: unknown): PrayerRequest[] {
  if (!Array.isArray(value)) {
    throw new Error("The prayer requests table returned an unexpected response.");
  }

  return value.map((item) => {
    if (!isRecord(item)) {
      throw new Error("A prayer request could not be displayed.");
    }

    const id = readId(item.id);
    const request = readText(item, ["request_text", "request"]);
    if (id === null || !request) {
      throw new Error("A prayer request is missing its ID or request text.");
    }

    return {
      id,
      name: readText(item, ["sender_name", "name"]) ?? "Anonymous",
      request,
      createdAt: readText(item, ["created_at"]),
      isRead: typeof item.is_read === "boolean" ? item.is_read : null,
    };
  });
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "An unexpected Supabase error occurred.";
}

function formatDate(value: string | null) {
  if (!value) {
    return "Date not provided";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

export default function AdminDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(supabase !== null);
  const [authError, setAuthError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [tab, setTab] = useState<Tab>("announcements");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);
  const [prayerRequestsLoading, setPrayerRequestsLoading] = useState(true);
  const [announcementsError, setAnnouncementsError] = useState("");
  const [prayerRequestsError, setPrayerRequestsError] = useState("");
  const [isSavingAnnouncement, setIsSavingAnnouncement] = useState(false);
  const [busyPrayerId, setBusyPrayerId] = useState<string | number | null>(null);
  const [notice, setNotice] = useState("");

  const loadAnnouncements = useCallback(async () => {
    if (!supabase) {
      return;
    }

    setAnnouncementsLoading(true);
    setAnnouncementsError("");
    try {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setAnnouncements(parseAnnouncements(data));
    } catch (error) {
      console.error("Could not load admin announcements.", error);
      setAnnouncementsError(errorMessage(error));
    } finally {
      setAnnouncementsLoading(false);
    }
  }, [supabase]);

  const loadPrayerRequests = useCallback(async () => {
    if (!supabase) {
      return;
    }

    setPrayerRequestsLoading(true);
    setPrayerRequestsError("");
    try {
      const { data, error } = await supabase
        .from("prayer_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setPrayerRequests(parsePrayerRequests(data));
    } catch (error) {
      console.error("Could not load admin prayer requests.", error);
      setPrayerRequestsError(errorMessage(error));
    } finally {
      setPrayerRequestsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      return;
    }

    let active = true;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) {
        return;
      }

      setSession(nextSession);
      setAuthLoading(false);
      if (!nextSession) {
        setAnnouncements([]);
        setPrayerRequests([]);
      } else if (event !== "INITIAL_SESSION") {
        void loadAnnouncements();
        void loadPrayerRequests();
      }
    });

    async function restoreSession(client: BrowserSupabaseClient) {
      try {
        const { data, error } = await client.auth.getSession();
        if (!active) {
          return;
        }

        if (error) {
          console.error("Could not restore the admin session.", error);
          setAuthError("Your session could not be checked. Please sign in again.");
        } else {
          setSession(data.session);
          if (data.session) {
            await Promise.all([loadAnnouncements(), loadPrayerRequests()]);
          }
        }
      } catch (error) {
        if (active) {
          console.error("Unexpected error restoring the admin session.", error);
          setAuthError("Your session could not be checked. Please sign in again.");
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    void restoreSession(client);
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadAnnouncements, loadPrayerRequests]);

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setAuthError("Supabase is not configured for this app.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setIsSigningIn(true);
    setAuthError("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      setSession(data.session);
    } catch (error) {
      console.error("Admin sign-in failed.", error);
      setAuthError("Sign-in failed. Check your email and password.");
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) {
      return;
    }

    setAuthError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      setSession(null);
    } catch (error) {
      console.error("Admin sign-out failed.", error);
      setAuthError("You could not be signed out. Please try again.");
    }
  }

  async function handleCreateAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const eventDate = String(formData.get("event_date") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();

    if (!title || !content) {
      setAnnouncementsError("Enter both a title and announcement content.");
      return;
    }

    setIsSavingAnnouncement(true);
    setAnnouncementsError("");
    setNotice("");
    try {
      const announcement: {
        title: string;
        event_date?: string;
        content: string;
      } = { title, content };
      if (eventDate) {
        announcement.event_date = eventDate;
      }

      const { error } = await supabase.from("announcements").insert(announcement);
      if (error) {
        throw error;
      }

      form.reset();
      setNotice("Announcement published.");
      await loadAnnouncements();
    } catch (error) {
      console.error("Could not create an announcement.", error);
      setAnnouncementsError(errorMessage(error));
    } finally {
      setIsSavingAnnouncement(false);
    }
  }

  async function handleDeleteAnnouncement(announcement: Announcement) {
    if (!supabase || !window.confirm(`Delete "${announcement.title}"?`)) {
      return;
    }

    setAnnouncementsError("");
    setNotice("");
    try {
      const { error } = await supabase
        .from("announcements")
        .delete()
        .eq("id", announcement.id);
      if (error) {
        throw error;
      }

      setNotice("Announcement deleted.");
      await loadAnnouncements();
    } catch (error) {
      console.error("Could not delete an announcement.", error);
      setAnnouncementsError(errorMessage(error));
    }
  }

  async function handleTogglePrayerRead(request: PrayerRequest) {
    if (!supabase || request.isRead === null) {
      return;
    }

    setBusyPrayerId(request.id);
    setPrayerRequestsError("");
    try {
      const { error } = await supabase
        .from("prayer_requests")
        .update({ is_read: !request.isRead })
        .eq("id", request.id);
      if (error) {
        throw error;
      }

      await loadPrayerRequests();
    } catch (error) {
      console.error("Could not update prayer request status.", error);
      setPrayerRequestsError(errorMessage(error));
    } finally {
      setBusyPrayerId(null);
    }
  }

  if (authLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#f7f6f2] px-4 text-[#17243a]">
        <p className="flex items-center gap-3 text-sm text-slate-600">
          <LoaderCircle className="animate-spin" size={18} aria-hidden="true" />
          Checking your session...
        </p>
      </main>
    );
  }

  if (!supabase) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-3xl bg-[#f7f6f2] px-4 py-12 text-[#17243a] sm:px-8">
        <section role="alert" className="rounded-3xl bg-white p-6">
          Supabase is not configured. Set the project URL and publishable key.
        </section>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-3xl bg-[#f7f6f2] px-4 py-12 text-[#17243a] sm:px-8">
        <section className="rounded-3xl border border-[#e7e4dc] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a]">
            Seach Apostolic Church
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Sign in with an authorized church administrator account.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold">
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
              <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold">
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
            {authError ? (
              <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {authError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={isSigningIn}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSigningIn ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f6f2] px-4 py-8 text-[#17243a] sm:px-8 sm:py-12">
      <div className="mx-auto w-full max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1e3a8a]">
              Seach Apostolic Church
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Admin dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">{session.user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/admin/giving"
              className="text-sm font-semibold text-[#1e3a8a] hover:text-[#172f73]"
            >
              Manage giving settings
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-[#dcdde2] bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-[#1e3a8a]"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </header>

        {authError ? (
          <p role="alert" className="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {authError}
          </p>
        ) : null}

        <div
          role="tablist"
          aria-label="Admin sections"
          className="mb-6 flex gap-2 border-b border-[#e7e4dc]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "announcements"}
            onClick={() => setTab("announcements")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              tab === "announcements"
                ? "border-[#1e3a8a] text-[#1e3a8a]"
                : "border-transparent text-slate-500"
            }`}
          >
            Announcements
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "prayer-requests"}
            onClick={() => setTab("prayer-requests")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              tab === "prayer-requests"
                ? "border-[#1e3a8a] text-[#1e3a8a]"
                : "border-transparent text-slate-500"
            }`}
          >
            Prayer Requests
          </button>
        </div>

        {notice ? (
          <p role="status" className="mb-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </p>
        ) : null}

        {tab === "announcements" ? (
          <section role="tabpanel" aria-label="Announcements" className="space-y-6">
            <form
              onSubmit={handleCreateAnnouncement}
              className="space-y-4 rounded-3xl border border-[#e7e4dc] bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#e7ecfa] text-[#1e3a8a]">
                  <Megaphone size={19} aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold">Publish an announcement</h2>
              </div>
              <div>
                <label htmlFor="announcement-title" className="mb-2 block text-sm font-semibold">
                  Title
                </label>
                <input
                  id="announcement-title"
                  name="title"
                  required
                  maxLength={200}
                  className="w-full rounded-2xl border border-[#dcdde2] px-4 py-3 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
                />
              </div>
              <div>
                <label htmlFor="announcement-date" className="mb-2 block text-sm font-semibold">
                  Event date <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="announcement-date"
                  name="event_date"
                  type="date"
                  className="w-full rounded-2xl border border-[#dcdde2] px-4 py-3 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10 sm:max-w-xs"
                />
              </div>
              <div>
                <label htmlFor="announcement-content" className="mb-2 block text-sm font-semibold">
                  Content
                </label>
                <textarea
                  id="announcement-content"
                  name="content"
                  required
                  rows={5}
                  maxLength={10000}
                  className="w-full resize-y rounded-2xl border border-[#dcdde2] px-4 py-3 leading-6 outline-none focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
                />
              </div>
              {announcementsError ? (
                <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {announcementsError}
                </p>
              ) : null}
              <button
                type="submit"
                disabled={isSavingAnnouncement}
                className="inline-flex items-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSavingAnnouncement ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                    Publishing...
                  </>
                ) : (
                  "Publish announcement"
                )}
              </button>
            </form>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Published announcements</h2>
              {announcementsLoading ? (
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                  Loading announcements...
                </p>
              ) : announcements.length === 0 && !announcementsError ? (
                <p className="rounded-3xl border border-[#e7e4dc] bg-white p-6 text-sm text-slate-600">
                  No announcements have been published.
                </p>
              ) : (
                announcements.map((announcement) => (
                  <article
                    key={announcement.id}
                    className="flex flex-col gap-4 rounded-3xl border border-[#e7e4dc] bg-white p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold">{announcement.title}</h3>
                      {announcement.eventDate ? (
                        <p className="mt-1 flex items-center gap-2 text-xs font-medium text-[#1e3a8a]">
                          <CalendarDays size={14} aria-hidden="true" />
                          {formatDate(announcement.eventDate)}
                        </p>
                      ) : null}
                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                        {announcement.content}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAnnouncement(announcement)}
                      className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Delete
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>
        ) : (
          <section role="tabpanel" aria-label="Prayer requests">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#e7ecfa] text-[#1e3a8a]">
                <CalendarDays size={19} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold">Prayer requests</h2>
                <p className="text-sm text-slate-600">
                  Private submissions, newest first.
                </p>
              </div>
            </div>
            {prayerRequestsError ? (
              <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {prayerRequestsError}
              </p>
            ) : null}
            {prayerRequestsLoading ? (
              <p className="flex items-center gap-2 text-sm text-slate-600">
                <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                Loading prayer requests...
              </p>
            ) : prayerRequests.length === 0 && !prayerRequestsError ? (
              <p className="rounded-3xl border border-[#e7e4dc] bg-white p-6 text-sm text-slate-600">
                No prayer requests have been submitted.
              </p>
            ) : (
              <div className="space-y-4">
                {prayerRequests.map((request) => (
                  <article
                    key={request.id}
                    className="rounded-3xl border border-[#e7e4dc] bg-white p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold">{request.name}</p>
                        <time className="mt-1 block text-xs text-slate-500">
                          {formatDate(request.createdAt)}
                        </time>
                      </div>
                      {request.isRead === null ? (
                        <span className="text-xs text-slate-500">
                          Read status unavailable
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busyPrayerId === request.id}
                          onClick={() => void handleTogglePrayerRead(request)}
                          className={`inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            request.isRead
                              ? "border border-[#dcdde2] text-slate-600 hover:bg-slate-50"
                              : "bg-[#1e3a8a] text-white hover:bg-[#172f73]"
                          }`}
                        >
                          {busyPrayerId === request.id ? (
                            <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                          ) : null}
                          {request.isRead ? "Mark as unread" : "Mark as Prayed/Read"}
                        </button>
                      )}
                    </div>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                      {request.request}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
