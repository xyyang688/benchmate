"use client";

import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  PageTitle,
  PositionCard,
  StatCard,
  StatusRail,
  StatusStamp,
} from "@/components/bits";
import FinishSetup from "@/components/finish-setup";
import { api } from "@/utils/trpc/api";

export default function DashboardPage() {
  const { data: me, isLoading } = api.profiles.me.useQuery();
  if (isLoading) return <p className="text-gray-500">Loading…</p>;
  if (!me) return <FinishSetup />;
  return me.role === "pi" ? <PiDashboard name={me.name} /> : <StudentDashboard name={me.name} />;
}

function StudentDashboard({ name }: { name: string }) {
  const { data: apps } = api.applications.mine.useQuery();
  const { data: saved } = api.positions.bookmarks.useQuery();
  const active = apps?.filter((a) => a.status !== "withdrawn" && a.status !== "declined") ?? [];
  const interviews = active.filter((a) => a.status === "interview").length;
  const offers = active.filter((a) => a.status === "accepted").length;

  return (
    <div className="flex flex-col gap-10">
      <PageTitle title={`Welcome back, ${name.split(" ")[0]}`} subtitle="Here's where your research applications stand.">
        <Button asChild><Link href="/explore">Find opportunities</Link></Button>
      </PageTitle>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Applications" value={active.length} note={`${apps?.length ?? 0} total`} />
        <StatCard label="Interviews" value={interviews} note={interviews ? "Great progress!" : "No interviews yet"} tone={interviews ? "positive" : "neutral"} />
        <StatCard label="Offers" value={offers} note={offers ? "Congratulations!" : "Keep going"} tone={offers ? "positive" : "neutral"} />
        <StatCard label="Saved Positions" value={saved?.length ?? 0} note="Bookmarked for later" tone="positive" />
      </div>

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">My applications</h2>
        {apps?.length === 0 && <Empty>You haven&apos;t applied anywhere yet. <Link href="/explore" className="text-brand font-medium">Browse opportunities →</Link></Empty>}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          {apps?.map((a) => (
            <Link
              key={a.id}
              href={`/positions/${a.position.id}`}
              className="grid gap-4 border-b border-gray-100 px-6 py-5 transition-colors last:border-0 hover:bg-gray-50 md:grid-cols-[1fr_340px_20px] md:items-center"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{a.position.title}</p>
                <p className="text-sm text-gray-500">
                  {a.position.lab.name} · Updated {a.updatedAt.toLocaleDateString()}
                </p>
              </div>
              {a.status === "declined" || a.status === "withdrawn" ? (
                <div className="md:justify-self-center"><StatusStamp status={a.status} /></div>
              ) : (
                <StatusRail status={a.status} />
              )}
              <ChevronRight className="hidden size-5 text-gray-300 md:block" />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold text-gray-900">Saved positions</h2>
        {saved?.length === 0 && <Empty>Bookmark positions to compare them here.</Empty>}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {saved?.map((p) => <PositionCard key={p.id} p={p} />)}
        </div>
      </section>
    </div>
  );
}

function PiDashboard({ name }: { name: string }) {
  const { data: labs } = api.labs.mine.useQuery();
  const positions = labs?.flatMap((l) => l.positions) ?? [];
  const live = positions.flatMap((p) => p.applications).filter((a) => a.status !== "withdrawn");
  const fresh = live.filter((a) => a.status === "submitted").length;

  return (
    <div className="flex flex-col gap-10">
      <PageTitle title={`Welcome, ${name}`} subtitle="Manage your labs, positions and applicants.">
        <Button asChild variant="outline"><Link href="/dashboard/labs/new"><Plus /> New lab</Link></Button>
      </PageTitle>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Labs" value={labs?.length ?? 0} note="Under your management" />
        <StatCard label="Open Positions" value={positions.filter((p) => p.isOpen).length} note={`${positions.length} total`} />
        <StatCard label="Applications" value={live.length} note="Across all positions" />
        <StatCard label="New to Review" value={fresh} note={fresh ? "Waiting for your review" : "All caught up"} tone={fresh ? "negative" : "positive"} />
      </div>

      {labs?.length === 0 && (
        <Empty>
          Start by <Link href="/dashboard/labs/new" className="text-brand font-semibold">registering your lab</Link>.
        </Empty>
      )}

      {labs?.map((lab) => (
        <section key={lab.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="from-brand to-navy grid size-11 place-items-center rounded-full bg-gradient-to-br text-sm font-semibold text-white">
                {lab.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
              </span>
              <div>
                <Link href={`/labs/${lab.id}`} className="hover:text-brand text-lg font-bold text-gray-900">{lab.name}</Link>
                <p className="text-sm text-gray-500">{lab.department}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" asChild><Link href={`/dashboard/labs/new?edit=${lab.id}`}>Edit lab</Link></Button>
              <Button size="sm" asChild><Link href={`/dashboard/positions/new?lab=${lab.id}`}><Plus /> Post position</Link></Button>
            </div>
          </div>
          {lab.positions.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-gray-500">No positions posted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500">
                  <tr>
                    <th className="px-6 py-3">Position</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">New</th>
                    <th className="px-3 py-3 text-right">In review</th>
                    <th className="px-3 py-3 text-right">Total</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {lab.positions.map((p) => {
                    const apps = p.applications.filter((a) => a.status !== "withdrawn");
                    const n = apps.filter((a) => a.status === "submitted").length;
                    const review = apps.filter((a) => a.status === "reviewing" || a.status === "interview").length;
                    return (
                      <tr key={p.id} className="border-t border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{p.title}</td>
                        <td className="px-3 py-4">
                          {p.isOpen ? (
                            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Open</span>
                          ) : (
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">Closed</span>
                          )}
                        </td>
                        <td className="px-3 py-4 text-right">
                          {n > 0 ? <span className="bg-brand rounded-full px-2 py-0.5 text-xs font-semibold text-white">{n}</span> : <span className="text-gray-400">0</span>}
                        </td>
                        <td className="px-3 py-4 text-right text-gray-700">{review}</td>
                        <td className="px-3 py-4 text-right text-gray-700">{apps.length}</td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/dashboard/positions/${p.id}`} className="text-brand hover:text-navy font-semibold">Review →</Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
