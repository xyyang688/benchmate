"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  PageTitle,
  Panel,
  PositionCard,
  StatusRail,
  StatusStamp,
} from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function DashboardPage() {
  const { data: me, isLoading } = api.profiles.me.useQuery();
  if (isLoading || !me) return <p className="text-muted-foreground">Loading…</p>;
  return me.role === "pi" ? <PiDesk name={me.name} /> : <StudentDesk name={me.name} />;
}

function StudentDesk({ name }: { name: string }) {
  const { data: apps } = api.applications.mine.useQuery();
  const { data: saved } = api.positions.bookmarks.useQuery();
  const active = apps?.filter((a) => a.status !== "withdrawn") ?? [];

  const counts = {
    total: active.length,
    interview: active.filter((a) => a.status === "interview").length,
    accepted: active.filter((a) => a.status === "accepted").length,
  };

  return (
    <div>
      <PageTitle kicker="My desk" title={`Hi, ${name.split(" ")[0]}.`}>
        <Button asChild><Link href="/explore">Find positions</Link></Button>
      </PageTitle>

      <div className="mb-10 grid grid-cols-3 gap-3">
        {[
          ["Active applications", counts.total],
          ["Interviews", counts.interview],
          ["Offers", counts.accepted],
        ].map(([label, n]) => (
          <div key={label} className="bg-card rounded-md border-2 border-foreground/80 p-4">
            <p className="font-display text-4xl font-semibold">{n}</p>
            <p className="text-muted-foreground text-xs tracking-wider uppercase">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-4 text-2xl font-semibold">Applications</h2>
      {apps?.length === 0 && <Empty>You haven&apos;t applied anywhere yet.</Empty>}
      <ul className="mb-12 flex flex-col gap-3">
        {apps?.map((a) => (
          <li key={a.id}>
            <Link href={`/positions/${a.position.id}`}>
              <Panel className="grid gap-3 transition-colors hover:border-primary sm:grid-cols-[1fr_280px] sm:items-center">
                <div>
                  <p className="text-muted-foreground text-xs tracking-wider uppercase">{a.position.lab.name}</p>
                  <p className="text-lg font-semibold">{a.position.title}</p>
                  <p className="text-muted-foreground font-mono text-xs">
                    updated {a.updatedAt.toLocaleDateString()}
                  </p>
                </div>
                {a.status === "declined" || a.status === "withdrawn" ? (
                  <div className="sm:justify-self-end"><StatusStamp status={a.status} /></div>
                ) : (
                  <StatusRail status={a.status} />
                )}
              </Panel>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mb-4 text-2xl font-semibold">Saved for later</h2>
      {saved?.length === 0 && <Empty>Bookmark positions to compare them here.</Empty>}
      <div className="grid gap-5 md:grid-cols-3">
        {saved?.map((p) => <PositionCard key={p.id} p={p} />)}
      </div>
    </div>
  );
}

function PiDesk({ name }: { name: string }) {
  const { data: labs } = api.labs.mine.useQuery();

  return (
    <div>
      <PageTitle kicker="Lab desk" title={`Welcome, ${name}.`}>
        <Button asChild variant="outline"><Link href="/dashboard/labs/new"><Plus /> New lab</Link></Button>
      </PageTitle>

      {labs?.length === 0 && (
        <Empty>
          Start by <Link href="/dashboard/labs/new" className="text-foreground font-semibold underline">registering your lab</Link>.
        </Empty>
      )}

      <div className="flex flex-col gap-10">
        {labs?.map((lab) => (
          <section key={lab.id}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b-2 border-foreground/80 pb-2">
              <div>
                <p className="text-muted-foreground font-mono text-xs uppercase">{lab.department}</p>
                <Link href={`/labs/${lab.id}`} className="font-display text-3xl font-semibold hover:underline">{lab.name}</Link>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" asChild><Link href={`/dashboard/labs/new?edit=${lab.id}`}>Edit lab</Link></Button>
                <Button size="sm" asChild><Link href={`/dashboard/positions/new?lab=${lab.id}`}><Plus /> Post position</Link></Button>
              </div>
            </div>
            {lab.positions.length === 0 && <Empty>No positions posted yet.</Empty>}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                {lab.positions.length > 0 && (
                  <thead>
                    <tr className="text-muted-foreground text-left font-mono text-[10px] tracking-widest uppercase">
                      <th className="py-2">Position</th>
                      <th>Status</th>
                      <th className="text-right">New</th>
                      <th className="text-right">In review</th>
                      <th className="text-right">Total</th>
                      <th />
                    </tr>
                  </thead>
                )}
                <tbody>
                  {lab.positions.map((p) => {
                    const live = p.applications.filter((a) => a.status !== "withdrawn");
                    const fresh = live.filter((a) => a.status === "submitted").length;
                    const review = live.filter((a) => a.status === "reviewing" || a.status === "interview").length;
                    return (
                      <tr key={p.id} className="border-t border-dashed">
                        <td className="py-3 font-semibold">{p.title}</td>
                        <td>{p.isOpen ? <span className="text-primary font-semibold">Open</span> : <span className="text-muted-foreground">Closed</span>}</td>
                        <td className="text-right font-mono">{fresh > 0 ? <span className="bg-clay rounded-sm px-1.5 text-white">{fresh}</span> : 0}</td>
                        <td className="text-right font-mono">{review}</td>
                        <td className="text-right font-mono">{live.length}</td>
                        <td className="text-right">
                          <Link href={`/dashboard/positions/${p.id}`} className="font-semibold underline underline-offset-4">Review</Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
