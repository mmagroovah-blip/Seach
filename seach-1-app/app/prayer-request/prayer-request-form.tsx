"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createClient } from "@/utils/supabase/client";

type Feedback = {
  type: "success" | "error";
  message: string;
};

function isPrayerColumnMismatch(error: { code: string; message: string }) {
  return (
    error.code === "PGRST204" ||
    error.code === "42703" ||
    /column.*(sender_name|request_text).*schema cache/i.test(error.message)
  );
}

export default function PrayerRequestForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const request = String(formData.get("request") ?? "").trim();

    if (!request) {
      setFeedback({
        type: "error",
        message: "Please enter your prayer request before submitting.",
      });
      return;
    }

    if (request.length > 5000 || name.length > 120) {
      setFeedback({
        type: "error",
        message: "Please shorten your request or name and try again.",
      });
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setFeedback({
        type: "error",
        message:
          "Prayer requests are not connected yet. Please contact the church office.",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      let result = await supabase.from("prayer_requests").insert({
        sender_name: name || "Anonymous",
        request_text: request,
      });

      if (result.error && isPrayerColumnMismatch(result.error)) {
        result = await supabase.from("prayer_requests").insert({
          name: name || "Anonymous",
          request,
        });
      }

      if (result.error) {
        console.error("Failed to submit a prayer request.", result.error);
        setFeedback({
          type: "error",
          message:
            "We couldn't send your request right now. Please try again in a moment.",
        });
        return;
      }

      form.reset();
      setFeedback({
        type: "success",
        message:
          "Your request has been received. Our prayer team will be lifting it up.",
      });
    } catch (error) {
      console.error("Unexpected error while submitting a prayer request.", error);
      setFeedback({
        type: "error",
        message:
          "We couldn't send your request right now. Please try again in a moment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div>
        <label
          htmlFor="prayer-name"
          className="mb-2 flex items-center justify-between text-sm font-semibold"
        >
          <span>Name</span>
          <span className="font-normal text-slate-500">Optional</span>
        </label>
        <input
          id="prayer-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={120}
          className="w-full rounded-2xl border border-[#dcdde2] bg-white px-4 py-3.5 text-base outline-none transition placeholder:text-slate-400 focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
          placeholder="Your name"
        />
      </div>

      <div>
        <label
          htmlFor="prayer-request"
          className="mb-2 block text-sm font-semibold"
        >
          Prayer Request <span className="text-rose-700">*</span>
        </label>
        <textarea
          id="prayer-request"
          name="request"
          rows={7}
          required
          maxLength={5000}
          className="w-full resize-y rounded-2xl border border-[#dcdde2] bg-white px-4 py-3.5 text-base leading-7 outline-none transition placeholder:text-slate-400 focus:border-[#1e3a8a] focus:ring-4 focus:ring-blue-900/10"
          placeholder="Share what you would like us to pray for..."
        />
        <p className="mt-2 text-xs text-slate-500">
          Share only what you feel comfortable sharing.
        </p>
      </div>

      {feedback ? (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1e3a8a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
            Sending request
          </>
        ) : (
          <>
            Send prayer request <Send size={16} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
}
