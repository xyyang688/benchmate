"use client";

import { useParams } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Empty, PageTitle, Panel, PositionCard } from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function LabPage() {
  const id = Number(useParams<{ id: string }>().id);
  const { data: lab, isLoading, error } = api.labs.byId.useQuery({ id });

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (error || !lab) return <p>{error?.message ?? "Not found."}</p>;

  return (
    <div>
      <PageTitle kicker={lab.department} title={lab.name}>
        {lab.website && (
          <a href={lab.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-sm font-semibold underline underline-offset-4">
            Lab website <ExternalLink className="size-3" />
          </a>
        )}
      </PageTitle>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-6">
          <p className="text-lg leading-relaxed whitespace-pre-line">{lab.summary}</p>
          <h2 className="border-b-2 border-foreground/80 pb-2 text-2xl font-semibold">Positions</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {lab.positions.map((p) => (
              <PositionCard key={p.id} p={{ ...p, lab: { id: lab.id, name: lab.name, department: lab.department } }} />
            ))}
          </div>
          {lab.positions.length === 0 && <Empty>No positions posted yet.</Empty>}
        </div>
        <Panel className="self-start">
          <p className="text-muted-foreground font-mono text-[10px] tracking-widest uppercase">Principal investigator</p>
          <p className="font-display mt-1 text-2xl font-semibold">{lab.pi.name}</p>
          {lab.pi.department && <p className="text-sm">{lab.pi.department}</p>}
          {lab.pi.bio && <p className="text-muted-foreground mt-3 text-sm">{lab.pi.bio}</p>}
        </Panel>
      </div>
    </div>
  );
}
