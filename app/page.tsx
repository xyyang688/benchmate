"use client";

import Link from "next/link";
import { ArrowRight, ClipboardCheck, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PositionCard } from "@/components/bits";
import { api } from "@/utils/trpc/api";

const steps = [
  { Icon: Search, title: "Discover labs", text: "Search open research positions by topic, hours and pay across every department." },
  { Icon: Send, title: "Apply in minutes", text: "Upload your resume once, write a short note, and submit." },
  { Icon: ClipboardCheck, title: "Track every step", text: "See each application move from submitted to interview to accepted." },
];

export default function Landing() {
  const { data: me } = api.profiles.me.useQuery();
  const { data: latest } = api.positions.search.useQuery({});
  const { data: labs } = api.labs.list.useQuery();

  return (
    <div className="flex flex-col gap-20">
      <section className="relative overflow-hidden rounded-[2rem] border border-gray-100 bg-white px-6 py-16 text-center sm:px-12 sm:py-24">
        <div className="bg-brand/10 pointer-events-none absolute -top-24 -left-24 size-72 rounded-full blur-3xl" />
        <div className="bg-sun/20 pointer-events-none absolute -right-24 -bottom-24 size-72 rounded-full blur-3xl" />
        <p className="animate-fade-in-up bg-brand/10 text-brand mx-auto mb-6 inline-flex rounded-full px-4 py-1.5 text-sm font-medium">
          Undergraduate research, simplified
        </p>
        <h1 className="animate-fade-in-up font-display mx-auto max-w-4xl text-5xl leading-tight font-semibold text-gray-900 delay-100 sm:text-6xl">
          Find the research lab <span className="gradient-text">that fits you</span>
        </h1>
        <p className="animate-fade-in-up mx-auto mt-6 max-w-2xl text-lg text-gray-500 delay-200">
          Benchmate connects students looking for research experience with faculty who need
          help — no cold emails, no lost spreadsheets.
        </p>
        <div className="animate-fade-in-up mt-10 flex flex-wrap justify-center gap-3 delay-300">
          <Button size="lg" asChild>
            <Link href="/explore">
              Browse opportunities <ArrowRight />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href={me ? "/dashboard" : "/signup?role=pi"}>{me ? "Go to dashboard" : "I run a lab"}</Link>
          </Button>
        </div>
        <div className="mt-12 flex justify-center gap-10 text-sm text-gray-500">
          <div>
            <p className="text-navy text-2xl font-semibold">{latest?.length ?? "–"}</p>
            open positions
          </div>
          <div>
            <p className="text-navy text-2xl font-semibold">{labs?.length ?? "–"}</p>
            labs
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {steps.map(({ Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-gray-200 bg-white p-6">
            <span className="bg-brand/10 text-brand grid size-11 place-items-center rounded-xl">
              <Icon className="size-5" />
            </span>
            <p className="mt-4 text-lg font-semibold text-gray-900">{title}</p>
            <p className="mt-1 text-sm text-gray-500">{text}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recently posted</h2>
            <p className="text-gray-500">Fresh openings from labs on Benchmate.</p>
          </div>
          <Link href="/explore" className="text-brand hover:text-navy text-sm font-semibold">
            View all →
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latest?.slice(0, 3).map((p) => <PositionCard key={p.id} p={p} />)}
        </div>
        {latest?.length === 0 && <p className="text-sm text-gray-500">No positions yet — be the first lab to post one.</p>}
      </section>
    </div>
  );
}
