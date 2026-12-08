import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function EventsLoading() {
  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#17243a]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-8">
        <span className="text-sm font-semibold sm:text-lg">
          Seach Apostolic Church
        </span>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Home
        </Link>
      </header>
      <div className="mx-auto w-full max-w-5xl animate-pulse px-4 pb-16 pt-6 sm:px-8 sm:pt-12">
        <div className="mb-8 h-48 rounded-[1.75rem] bg-[#dfe5f3] sm:mb-10" />
        <div className="space-y-4">
          <div className="h-36 rounded-3xl bg-white" />
          <div className="h-36 rounded-3xl bg-white" />
        </div>
      </div>
    </main>
  );
}
