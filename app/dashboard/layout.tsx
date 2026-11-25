import { requireUser } from "@/utils/supabase/auth";

/** Every /dashboard route requires a signed-in user (server-side check). */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}
