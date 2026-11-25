"use client";

import Link from "next/link";
import { Empty, PageTitle } from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function LabsPage() {
  const { data: labs, isLoading } = api.labs.list.useQuery();
  return (
    <div>
      <PageTitle kicker="Directory" title="Labs" />
      {isLoading && <p className="text-muted-foreground text-sm">Loading…</p>}
      {labs?.length === 0 && <Empty>No labs have joined yet.</Empty>}
      <ul className="divide-y-2 divide-dashed">
        {labs?.map((lab) => (
          <li key={lab.id}>
            <Link href={`/labs/${lab.id}`} className="group grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">{lab.department}</p>
                <h2 className="text-2xl font-semibold group-hover:underline">{lab.name}</h2>
                <p className="text-muted-foreground line-clamp-2 max-w-3xl text-sm">{lab.summary}</p>
                <p className="mt-1 text-sm">PI: {lab.pi.name}</p>
              </div>
              <span className="bg-primary text-primary-foreground justify-self-start rounded-sm px-3 py-1 font-mono text-xs font-bold sm:justify-self-end">
                {lab.openPositions} open
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
