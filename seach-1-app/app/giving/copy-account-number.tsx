"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

export default function CopyAccountNumber({
  accountNumber,
}: {
  accountNumber: string;
}) {
  const [message, setMessage] = useState("");

  async function copyAccountNumber() {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setMessage("Account number copied");
    } catch (error) {
      console.error("Could not copy the bank account number.", error);
      setMessage("Copy failed. Please select the account number manually.");
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        onClick={copyAccountNumber}
        disabled={!accountNumber}
        className="inline-flex items-center gap-2 rounded-full bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#172f73] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {message === "Account number copied" ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
        {message === "Account number copied"
          ? "Copied"
          : "Copy Account Number"}
      </button>
      {message ? (
        <span role="status" aria-live="polite" className="text-xs text-slate-500">
          {message}
        </span>
      ) : null}
    </div>
  );
}
