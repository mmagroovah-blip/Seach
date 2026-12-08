import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Giving & Tithes | Seach Apostolic Church",
  description:
    "Support the ministry of Seach Apostolic Church through secure giving options.",
};

export default function GivingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
