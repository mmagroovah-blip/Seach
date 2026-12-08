import type { Metadata } from "next";
import { Heart, ShieldCheck } from "lucide-react";
import PrayerRequestForm from "./prayer-request-form";

export const metadata: Metadata = {
  title: "Prayer Request | Seach Apostolic Church",
  description:
    "Share a prayer request privately with the prayer team at Seach Apostolic Church.",
};

export default function PrayerRequestPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#17243a]">
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 pb-16 pt-7 sm:px-8 sm:pb-24 sm:pt-12 md:grid-cols-[1fr_0.72fr] md:items-start">
        <section>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#1e3a8a]">
            <Heart size={15} aria-hidden="true" />
            You are not alone
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            How can we pray for you?
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600">
            Whatever you are carrying, our prayer team would be honored to pray
            with you. Share as much or as little as you feel comfortable.
          </p>

          <div className="mt-8 rounded-3xl border border-[#e7e4dc] bg-white p-5 shadow-sm shadow-slate-900/[0.03] sm:p-7">
            <PrayerRequestForm />
          </div>
        </section>

        <aside className="rounded-3xl bg-[#e9edf8] p-6 sm:p-7">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#1e3a8a]">
            <ShieldCheck size={23} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-lg font-semibold">Your request is private</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Prayer requests are not shown on this website. They are submitted
            securely for the church prayer team.
          </p>
          <p className="mt-5 border-t border-[#d6deef] pt-5 text-sm leading-6 text-slate-600">
            Sharing your name is optional. You can send your request
            anonymously.
          </p>
        </aside>
      </div>
    </main>
  );
}
