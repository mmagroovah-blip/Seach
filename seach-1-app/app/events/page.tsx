import EventsList from "./events-list";
import {
  Megaphone,
} from "lucide-react";

export default function EventsPage() {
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

        <EventsList />
      </div>
    </main>
  );
}
