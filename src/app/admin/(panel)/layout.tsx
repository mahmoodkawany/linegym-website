import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { countUnread } from "@/lib/data";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <AdminNav unread={await countUnread()} />
      <main className="w-full max-w-5xl px-5 py-8 lg:px-12 lg:py-12">{children}</main>
    </div>
  );
}
