"use client";

import { useParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Empty, Panel, PositionCard } from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function LabPage() {
  const id = Number(useParams<{ id: string }>().id);
  const { data: lab, isLoading, error } = api.labs.byId.useQuery({ id });

  if (isLoading) return <p className="text-gray-500">Loading…</p>;
  if (error || !lab) return <p>{error?.message ?? "Not found."}</p>;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-center gap-6 rounded-[2rem] border border-gray-100 bg-white p-8 md:flex-row md:items-start">
        <span className="from-brand to-navy grid size-24 shrink-0 place-items-center rounded-full bg-gradient-to-br text-3xl font-semibold text-white ring-4 ring-gray-50">
          {lab.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
        </span>
        <div className="flex-1 text-center md:text-left">
          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">{lab.department}</span>
          <h1 className="font-display mt-2 text-4xl font-semibold text-gray-900">{lab.name}</h1>
          <p className="mt-3 leading-relaxed whitespace-pre-line text-gray-600">{lab.summary}</p>
          {lab.website && (
            <a href={lab.website} target="_blank" rel="noreferrer" className="text-brand hover:text-navy mt-4 inline-flex items-center gap-1 text-sm font-semibold">
              Visit lab website <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h2 className="mb-4 text-xl font-bold text-gray-900">Open positions</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {lab.positions.map((p) => (
              <PositionCard key={p.id} p={{ ...p, lab: { id: lab.id, name: lab.name, department: lab.department } }} />
            ))}
          </div>
          {lab.positions.length === 0 && <Empty>No positions posted yet.</Empty>}
        </div>
        <Panel className="self-start">
          <p className="text-sm font-medium text-gray-500">Principal investigator</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{lab.pi.name}</p>
          {lab.pi.department && <p className="text-sm text-gray-500">{lab.pi.department}</p>}
          {lab.pi.bio && <p className="mt-3 text-sm text-gray-600">{lab.pi.bio}</p>}
        </Panel>
      </div>
    </div>
  );
}
