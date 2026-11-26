"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Bookmark, BookmarkCheck, Clock, FileText, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  CompBadge,
  Panel,
  StatusRail,
  StatusStamp,
  TopicChip,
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

  if (isLoading) return <p className="text-gray-500">Loading…</p>;
  if (error || !p) return <p>{error?.message ?? "Not found."}</p>;

  const application = p.viewer?.application;
  const canApply = me?.role === "student" && p.isOpen && (!application || application.status === "withdrawn");

  return (
    <div>
      <Link href="/explore" className="hover:text-brand mb-6 inline-flex items-center gap-1 text-sm font-medium text-gray-500">
        <ArrowLeft className="size-4" /> Back to opportunities
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <article className="rounded-[2rem] border border-gray-100 bg-white p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">{p.lab.department}</span>
            {p.isOpen ? (
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">Accepting applications</span>
            ) : (
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">Closed</span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900">{p.title}</h1>
          <Link href={`/labs/${p.lab.id}`} className="text-brand hover:text-navy mt-1 inline-block font-semibold">
            {p.lab.name}
          </Link>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <Clock className="size-3" /> {p.hoursPerWeek} hrs/week
            </span>
            <CompBadge c={p.compensation} />
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <UserRound className="size-3" /> PI: {p.lab.pi.name}
            </span>
          </div>

          <hr className="my-6 border-gray-100" />
          <h2 className="mb-2 text-lg font-semibold text-gray-900">About this position</h2>
          <p className="leading-relaxed whitespace-pre-line text-gray-600">{p.description}</p>

          {p.topics.length > 0 && (
            <>
              <h2 className="mt-6 mb-2 text-lg font-semibold text-gray-900">Research areas</h2>
              <div className="flex flex-wrap gap-2">
                {p.topics.map((t) => <TopicChip key={t.id} name={t.name} />)}
              </div>
            </>
          )}
        </article>

        <aside className="flex flex-col gap-4">
          {!me && (
            <Panel>
              <p className="font-semibold text-gray-900">Interested in this position?</p>
              <p className="mt-1 mb-4 text-sm text-gray-500">Log in as a student to save or apply.</p>
              <Button asChild className="w-full"><Link href="/login">Log in</Link></Button>
            </Panel>
          )}

          {me?.role === "student" && (
            <Button variant="outline" onClick={() => bookmark.mutate({ id })} disabled={bookmark.isPending}>
              {p.viewer?.bookmarked ? <><BookmarkCheck className="text-brand" /> Saved</> : <><Bookmark /> Save for later</>}
            </Button>
          )}

          {application && application.status !== "withdrawn" && (
            <Panel className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Your application</h2>
                <StatusStamp status={application.status} />
              </div>
              <StatusRail status={application.status} />
              {application.piNote && (
                <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                  <p className="mb-0.5 text-xs font-semibold text-blue-700">Message from the lab</p>
                  {application.piNote}
                </div>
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
              <h2 className="font-semibold text-gray-900">Apply to this position</h2>
              <p className="mt-1 mb-4 text-sm text-gray-500">
                {me?.resumePath ? (
                  <span className="inline-flex items-center gap-1"><FileText className="text-brand size-4" /> Your profile resume will be attached.</span>
                ) : (
                  <>No resume on file — <Link href="/profile" className="text-brand font-medium">upload one</Link> first (optional).</>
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
                <p className="text-right text-xs text-gray-400">{statement.trim().length} / 20 characters minimum</p>
                {submit.error && <p className="text-sm text-red-600">{errorText(submit.error)}</p>}
                <Button type="submit" disabled={submit.isPending || statement.trim().length < 20}>
                  {submit.isPending ? "Submitting…" : "Submit application"}
                </Button>
              </form>
            </Panel>
          )}

          {p.viewer?.isOwner && (
            <Panel>
              <p className="mb-3 text-sm text-gray-500">You manage this lab.</p>
              <Button asChild className="w-full"><Link href={`/dashboard/positions/${p.id}`}>Manage applicants</Link></Button>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
