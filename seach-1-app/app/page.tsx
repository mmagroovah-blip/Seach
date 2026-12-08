import Link from "next/link";
import Image from "next/image";
import { withBasePath } from "@/lib/site-path";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  MessageCircle,
  Play,
} from "lucide-react";

// Replace these sample values with Seach Apostolic Church's Sunday schedule.
const serviceTimes = [
  { day: "Sunday", time: "9:00 AM" },
  { day: "Sunday", time: "11:00 AM" },
];

const mapsUrl = "https://maps.app.goo.gl/yKmEzebNCsXT3VLP8";
const youtubeChannelUrl = "https://youtube.com/@seachtv";
const whatsappChannelUrl =
  "https://whatsapp.com/channel/0029VaDLIupAzNbyB99MJE1T";
const latestSermonVideoId = "a9hscREKP84";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f6f2] text-[#17243a]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-end px-5 py-4 sm:px-8 lg:px-12">
        <nav className="hidden items-center gap-9 text-sm font-medium text-slate-600 md:flex">
          <a className="transition hover:text-[#1e3a8a]" href="#visit">
            Plan a visit
          </a>
          <a className="transition hover:text-[#1e3a8a]" href="#sermon">
            Sermons
          </a>
          <Link className="transition hover:text-[#1e3a8a]" href="/events">
            Events
          </Link>
          <Link className="transition hover:text-[#1e3a8a]" href="/prayer-request">
            Prayer request
          </Link>
          <Link className="transition hover:text-[#1e3a8a]" href="/giving">
            Giving
          </Link>
        </nav>

        <a
          href="#visit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3a8a] px-3 py-3 text-xs font-semibold text-white transition hover:bg-[#172f73] sm:gap-2 sm:px-5 sm:text-sm"
        >
          <span className="whitespace-nowrap">Join us Sunday</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </header>

      <section
        id="top"
        className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:gap-16 md:pb-28 md:pt-20 lg:px-12"
      >
        <div>
          <div className="mb-7 flex items-center gap-4">
            <Image
              src={withBasePath("/icons/church-icon-192.png")}
              alt="Seach Apostolic Church logo"
              width={72}
              height={72}
              className="size-16 shrink-0 rounded-full object-cover ring-4 ring-white shadow-md sm:size-[72px]"
            />
            <p className="text-lg font-semibold tracking-tight sm:text-xl">
              Seach Apostolic Church
            </p>
          </div>
          <p className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#1e3a8a]">
            <span className="h-px w-8 bg-[#1e3a8a]" />
            A community of faith
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Come as you are.
            <br />
            <span className="font-serif font-normal italic text-[#1e3a8a]">
              Grow in faith.
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
            There is a place for you at Seach Apostolic Church. Find a welcoming community,
            meaningful worship, and room to grow together.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#visit"
              className="inline-flex items-center gap-2 rounded-full bg-[#1e3a8a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#172f73]"
            >
              Plan your visit <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a
              href="#sermon"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-[#17243a] transition hover:bg-white"
            >
              <Play size={16} fill="currentColor" aria-hidden="true" />
              Watch a sermon
            </a>
            <a
              href={whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-[#1e3a8a] transition hover:bg-white"
            >
              <MessageCircle size={17} aria-hidden="true" />
              Follow on WhatsApp
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md md:ml-auto">
          <div
            aria-hidden="true"
            className="absolute -right-7 -top-7 size-32 rounded-full border border-[#d9d4c8] sm:-right-10 sm:-top-10 sm:size-44"
          />
          <div className="relative overflow-hidden rounded-[2rem] bg-[#1e3a8a] p-8 text-white shadow-xl shadow-blue-950/10 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute -bottom-28 -right-16 size-64 rounded-full border border-white/15"
            />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                You are invited
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                Sunday service
              </h2>
              <p className="mt-2 text-sm text-blue-100">
                Come worship and connect with us.
              </p>
              <div className="mt-8 space-y-3">
                {serviceTimes.map((service, index) => (
                  <div
                    key={`${service.day}-${service.time}`}
                    className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-5 py-4"
                  >
                    <span className="text-sm text-blue-100">
                      {service.day} {index === 0 ? "worship" : "gathering"}
                    </span>
                    <span className="font-semibold">{service.time}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs text-blue-200">
                All are welcome. We look forward to meeting you.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="visit"
        className="border-y border-[#e7e4dc] bg-white/70"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:items-center md:gap-16 md:py-16 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e3a8a]">
              Come find us
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              We saved you a seat.
            </h2>
            <p className="mt-4 max-w-md leading-7 text-slate-600">
              Whether it is your first visit or your church home, we would love
              to welcome you this Sunday.
            </p>
          </div>

          <div className="flex flex-col gap-6 rounded-3xl border border-[#e7e4dc] bg-[#f7f6f2] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#e7ecfa] text-[#1e3a8a]">
                <MapPin size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-semibold">Get directions</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Find Seach Apostolic Church on Google Maps and plan your visit.
                </p>
              </div>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#172f73]"
            >
              Get directions <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section
        id="sermon"
        className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24 lg:px-12"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1e3a8a]">
              Watch and reflect
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Latest Sermon
            </h2>
          </div>
          <a
            href={youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            Visit Seach TV <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>

        <div className="overflow-hidden rounded-[1.5rem] bg-[#101827] shadow-xl shadow-slate-900/10">
          <iframe
            className="aspect-video w-full"
            src={`https://www.youtube-nocookie.com/embed/${latestSermonVideoId}?rel=0`}
            title="Latest sermon from Seach TV"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </section>

      <footer className="border-t border-[#e7e4dc]">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-7 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p className="font-semibold text-[#17243a]">
            Seach Apostolic Church
          </p>
          <p>A place to belong. A faith to grow.</p>
          <Link
            href="/events"
            className="font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            Events &amp; announcements
          </Link>
          <Link
            href="/prayer-request"
            className="font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            Prayer request
          </Link>
          <Link
            href="/giving"
            className="font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            Giving &amp; tithes
          </Link>
          <a
            href={whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-semibold text-[#1e3a8a] transition hover:text-[#172f73]"
          >
            <MessageCircle size={16} aria-hidden="true" />
            Follow Seach on WhatsApp
          </a>
        </div>
      </footer>
    </main>
  );
}
