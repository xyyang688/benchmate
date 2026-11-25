"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Bookmark, BookmarkCheck, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Panel,
  StatusRail,
  StatusStamp,
  TopicChip,
  compensationLabel,
  errorText,
} from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function PositionPage() {
  const id = Number(useParams<{ id: string }>().id);
  const utils = api.useUtils();
  const { data: me } = api.profiles.me.useQuery();
  const { data: p, isLoading, error } = api.positions.byId.useQuery({ id });

  const [statement, setStatement] = useState("");
  const submit = api.applications.submit.useMutation({
    onSuccess: () => utils.positions.byId.invalidate({ id }),
  });
  const withdraw = api.applications.withdraw.useMutation({
    onSuccess: () => utils.positions.byId.invalidate({ id }),
  });
  const bookmark = api.positions.toggleBookmark.useMutation({
    onSuccess: () => {
      utils.positions.byId.invalidate({ id });
      utils.positions.bookmarks.invalidate();
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (error || !p) return <p>{error?.message ?? "Not found."}</p>;

  const application = p.viewer?.application;
  const canApply = me?.role === "student" && p.isOpen && (!application || application.status === "withdrawn");

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <article>
        <Link href={`/labs/${p.lab.id}`} className="text-clay font-mono text-xs font-bold tracking-[0.2em] uppercase hover:underline">
          {p.lab.department} · {p.lab.name}
        </Link>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{p.title}</h1>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.topics.map((t) => <TopicChip key={t.id} name={t.name} />)}
        </div>
        <dl className="my-6 grid grid-cols-3 border-y-2 border-foreground/80 font-mono text-sm">
          {[
            ["Hours", `${p.hoursPerWeek}/wk`],
            ["Type", compensationLabel(p.compensation)],
            ["Status", p.isOpen ? "Open" : "Closed"],
          ].map(([k, v]) => (
            <div key={k} className="border-r py-3 pl-3 last:border-r-0">
              <dt className="text-muted-foreground text-[10px] tracking-widest uppercase">{k}</dt>
              <dd className="font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="leading-relaxed whitespace-pre-line">{p.description}</p>
        <p className="text-muted-foreground mt-8 text-sm">
          Principal investigator: <span className="text-foreground font-semibold">{p.lab.pi.name}</span>
        </p>
      </article>

      <aside className="flex flex-col gap-4">
        {!me && (
          <Panel>
            <p className="mb-3 text-sm">Sign in as a student to save or apply.</p>
            <Button asChild className="w-full"><Link href="/login">Sign in</Link></Button>
          </Panel>
        )}

        {me?.role === "student" && (
          <Button
            variant="outline"
            onClick={() => bookmark.mutate({ id })}
            disabled={bookmark.isPending}
          >
            {p.viewer?.bookmarked ? <><BookmarkCheck /> Saved</> : <><Bookmark /> Save for later</>}
          </Button>
        )}

        {application && application.status !== "withdrawn" && (
          <Panel className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your application</h2>
              <StatusStamp status={application.status} />
            </div>
            <StatusRail status={application.status} />
            {application.piNote && (
              <p className="bg-secondary rounded-sm p-3 text-sm">
                <span className="font-semibold">Note from the lab:</span> {application.piNote}
              </p>
            )}
            {application.status !== "accepted" && application.status !== "declined" && (
              <Button variant="ghost" size="sm" onClick={() => withdraw.mutate({ id: application.id })}>
                Withdraw application
              </Button>
            )}
          </Panel>
        )}

        {canApply && (
          <Panel>
            <h2 className="mb-1 text-xl font-semibold">Apply</h2>
            <p className="text-muted-foreground mb-3 text-xs">
              {me?.resumePath ? (
                <span className="flex items-center gap-1"><FileText className="size-3" /> Your profile resume will be attached.</span>
              ) : (
                <>No resume on file — <Link href="/profile" className="underline">upload one</Link> first (optional).</>
              )}
            </p>
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                submit.mutate({ positionId: id, statement }, { onSuccess: () => setStatement("") });
              }}
            >
              <Textarea
                rows={7}
                placeholder="Why this lab? What relevant coursework or experience do you have?"
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
              />
              <p className="text-muted-foreground text-right font-mono text-[11px]">{statement.trim().length}/20 min</p>
              {submit.error && <p className="text-destructive text-sm">{errorText(submit.error)}</p>}
              <Button type="submit" disabled={submit.isPending || statement.trim().length < 20}>
                {submit.isPending ? "Sending…" : "Submit application"}
              </Button>
            </form>
          </Panel>
        )}

        {p.viewer?.isOwner && (
          <Panel>
            <p className="mb-3 text-sm">You run this lab.</p>
            <Button asChild className="w-full"><Link href={`/dashboard/positions/${p.id}`}>Manage applicants</Link></Button>
          </Panel>
        )}
      </aside>
    </div>
  );
}
