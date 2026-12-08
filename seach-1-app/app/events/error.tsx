"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function EventsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("The events page failed to load.", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2] px-4 py-12 text-[#17243a]">
      <section className="w-full max-w-lg rounded-3xl border border-[#e7e4dc] bg-white p-7 text-center shadow-sm sm:p-9">
        <h1 className="text-2xl font-semibold tracking-tight">
          Announcements are unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          We couldn&apos;t reach the announcements feed. Please try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-full border border-[#dcdde2] px-5 py-3 text-sm font-semibold text-[#17243a] transition hover:bg-[#f7f6f2]"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
