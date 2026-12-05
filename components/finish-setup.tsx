"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/bits";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { api } from "@/utils/trpc/api";

/**
 * Shown on signed-in pages when the visitor has a login but no profile row
 * (for example, sign-up was interrupted). Without this the page would wait
 * on "Loading…" forever.
 */
export default function FinishSetup() {
  const supabase = createSupabaseComponentClient();
  const router = useRouter();
  const apiUtils = api.useUtils();

  const signOut = async () => {
    await supabase.auth.signOut();
    await apiUtils.invalidate();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="mx-auto mt-10 max-w-lg">
      <Panel>
        <h1 className="text-xl font-bold text-gray-900">Finish setting up your account</h1>
        <p className="mt-2 text-sm text-gray-500">
          You are signed in, but we could not find a profile for this account.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/signup">Finish setup</Link>
          </Button>
          <Button variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </Panel>
    </div>
  );
}
