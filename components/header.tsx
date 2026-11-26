"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FlaskConical, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { api } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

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

  const nav = [
    ...(me ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    { href: "/explore", label: "Opportunities" },
    { href: "/labs", label: "Labs" },
    ...(me ? [{ href: "/profile", label: "Profile" }] : []),
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <nav className="fixed top-0 right-0 left-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href={me ? "/dashboard" : "/"} className="flex items-center gap-2 transition-opacity hover:opacity-80">
            <span className="from-brand to-navy grid size-9 place-items-center rounded-xl bg-gradient-to-br text-white">
              <FlaskConical className="size-5" />
            </span>
            <span className="text-navy hidden text-xl font-semibold sm:inline">Benchmate</span>
          </Link>
          {me && (
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                me.role === "pi" ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700",
              )}
            >
              {me.role === "pi" ? "PI" : "Student"}
            </span>
          )}
        </div>

        <div className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "text-brand bg-brand/10"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {isLoading ? null : me ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="from-brand to-navy grid size-9 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold text-white outline-none">
                {me.name
                  .split(" ")
                  .filter((w) => w && !w.endsWith("."))
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-xl">
                <DropdownMenuLabel>
                  <p className="font-semibold">{me.name}</p>
                  <p className="text-xs font-normal text-gray-500">
                    {me.role === "pi" ? "Principal investigator" : "Student"}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/profile")}>
                  <UserRound /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link href="/login" className="hover:text-brand text-sm font-semibold text-gray-700">
                Log in
              </Link>
              <Link
                href="/signup"
                className="bg-brand hover:bg-navy rounded-full px-4 py-2 text-sm font-semibold text-white transition-colors duration-200"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="flex gap-1 overflow-x-auto border-t border-gray-100 px-4 py-2 md:hidden">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium",
              isActive(item.href) ? "text-brand bg-brand/10" : "text-gray-600",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
