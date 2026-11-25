import { requireUser } from "@/utils/supabase/auth";

export default async function ProfileLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}
