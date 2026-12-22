import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "لوحة التحكم", template: "%s | لوحة تحكم LINEGYM" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
