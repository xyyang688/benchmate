"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Empty, PageTitle } from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function LabsPage() {
  const { data: labs, isLoading } = api.labs.list.useQuery();
  return (
    <div>
      <PageTitle title="Labs" subtitle="Every research group on Benchmate." />
      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {labs?.length === 0 && <Empty>No labs have joined yet.</Empty>}
      <div className="flex flex-col gap-4">
        {labs?.map((lab) => (
          <Link
            key={lab.id}
            href={`/labs/${lab.id}`}
            className="group hover:border-brand/50 flex flex-col items-center gap-6 rounded-[2rem] border border-gray-100 bg-white p-7 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 md:flex-row"
          >
            <span className="from-brand to-navy grid size-20 shrink-0 place-items-center rounded-full bg-gradient-to-br text-2xl font-semibold text-white ring-4 ring-gray-50">
              {lab.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <h2 className="group-hover:text-brand text-xl font-bold text-gray-900 transition-colors">{lab.name}</h2>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">{lab.department}</span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                PI: <span className="font-medium text-gray-700">{lab.pi.name}</span>
              </p>
              <p className="mt-2 line-clamp-2 text-sm text-gray-500">{lab.summary}</p>
            </div>
            <div className="flex shrink-0 flex-col items-center gap-1">
              <span className="text-brand text-3xl font-semibold">{lab.openPositions}</span>
              <span className="text-xs text-gray-400">open positions</span>
              <ArrowUpRight className="group-hover:text-brand mt-1 size-4 text-gray-300" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
