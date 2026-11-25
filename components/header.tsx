"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FlaskConical, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { api } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

const links = [
  { href: "/explore", label: "Positions" },
  { href: "/labs", label: "Labs" },
];

export default function Header() {
  const supabase = createSupabaseComponentClient();
  const router = useRouter();
  const pathname = usePathname();
  const apiUtils = api.useUtils();
  const { data: me, isLoading } = api.profiles.me.useQuery();

  const signOut = async () => {
    await supabase.auth.signOut();
    await apiUtils.invalidate();
    router.push("/");
    router.refresh();
  };

  const nav = me ? [...links, { href: "/dashboard", label: "My desk" }] : links;

  return (
    <header className="border-foreground/80 bg-background/90 sticky top-0 z-20 border-b-2 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="bg-primary text-primary-foreground grid size-8 place-items-center rounded-sm">
            <FlaskConical className="size-4" />
          </span>
          <span className="font-display text-xl font-semibold">Benchmate</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-sm px-3 py-1.5 text-sm font-semibold transition-colors",
                pathname.startsWith(l.href)
                  ? "bg-foreground text-background"
                  : "hover:bg-secondary",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? null : me ? (
            <>
              <Link
                href="/profile"
                className="hidden text-right text-sm leading-tight md:block"
              >
                <span className="block font-semibold">{me.name}</span>
                <span className="text-muted-foreground text-xs uppercase tracking-wider">
                  {me.role === "pi" ? "Principal investigator" : "Student"}
                </span>
              </Link>
              <Button variant="ghost" size="icon" onClick={signOut} title="Sign out">
                <LogOut />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Join</Link>
              </Button>
            </>
          )}
        </div>
      </div>
      {/* Mobile nav */}
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 sm:hidden">
        {nav.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "rounded-sm px-3 py-1 text-sm font-semibold",
              pathname.startsWith(l.href) ? "bg-foreground text-background" : "bg-secondary",
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
