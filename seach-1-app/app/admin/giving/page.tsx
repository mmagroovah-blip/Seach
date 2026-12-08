import type { Metadata } from "next";
import GivingAdminPanel from "./giving-admin-panel";

export const metadata: Metadata = {
  title: "Manage Giving | Seach Apostolic Church",
  robots: { index: false, follow: false },
};

export default function GivingAdminPage() {
  return <GivingAdminPanel />;
}
