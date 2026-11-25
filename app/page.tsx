"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PositionCard } from "@/components/bits";
import { api } from "@/utils/trpc/api";

const steps = [
  ["01", "Browse benches", "Search open positions by topic, hours and pay across every department."],
  ["02", "Apply once", "Upload your resume to your profile, write a short note, and you're in."],
  ["03", "Track it", "Watch each application move from submitted to interview to accepted."],
];

export default function Landing() {
  const { data: me } = api.profiles.me.useQuery();
  const { data: latest } = api.positions.search.useQuery({});

  return (
    <div className="flex flex-col gap-16">
      <section className="grid gap-10 pt-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div>
          <p className="text-clay mb-4 font-mono text-xs font-bold tracking-[0.25em] uppercase">
            Undergraduate research, matched
          </p>
          <h1 className="text-5xl leading-[1.05] font-semibold sm:text-7xl">
            Find the lab bench <em className="text-primary">that fits you.</em>
          </h1>
          <p className="text-muted-foreground mt-6 max-w-xl text-lg">
            Benchmate connects students who want research experience with the
            faculty who need help. No cold emails, no lost spreadsheets.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href="/explore">
                Browse positions <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={me ? "/dashboard" : "/signup"}>
                {me ? "Go to my desk" : "I run a lab"}
              </Link>
            </Button>
          </div>
        </div>
        <ol className="flex flex-col gap-3">
          {steps.map(([n, t, d]) => (
            <li key={n} className="bg-card flex gap-4 rounded-md border-2 border-foreground/80 p-4">
              <span className="font-display text-primary text-3xl font-semibold">{n}</span>
              <div>
                <p className="font-semibold">{t}</p>
                <p className="text-muted-foreground text-sm">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between border-b-2 border-foreground/80 pb-3">
          <h2 className="text-3xl font-semibold">Freshly posted</h2>
          <Link href="/explore" className="text-sm font-semibold underline underline-offset-4">
            See all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {latest?.slice(0, 3).map((p) => <PositionCard key={p.id} p={p} />)}
        </div>
        {latest?.length === 0 && (
          <p className="text-muted-foreground text-sm">No positions yet — be the first lab to post one.</p>
        )}
      </section>
    </div>
  );
}
