"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Empty, PageTitle, Panel, StatusStamp, type Status } from "@/components/bits";
import { PositionForm } from "@/components/position-form";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { resumeUrl } from "@/utils/supabase/storage";
import { api, type RouterOutputs } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

type Applicant = RouterOutputs["applications"]["forPosition"]["applications"][number];
const REVIEW_STATES = ["submitted", "reviewing", "interview", "accepted", "declined"] as const;

export default function ManagePositionPage() {
  const id = Number(useParams<{ id: string }>().id);
  const router = useRouter();
  const utils = api.useUtils();
  const [tab, setTab] = useState<"applicants" | "edit">("applicants");
  const [filter, setFilter] = useState<Status | "all">("all");

  const { data, error, isLoading } = api.applications.forPosition.useQuery({ id });
  const { data: position } = api.positions.byId.useQuery({ id });
  const setOpen = api.positions.setOpen.useMutation({ onSuccess: () => utils.invalidate() });
  const update = api.positions.update.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      setTab("applicants");
    },
  });
  const remove = api.positions.remove.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      router.push("/dashboard");
    },
  });

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (error || !data) return <p>{error?.message ?? "Not found."}</p>;

  const apps = data.applications.filter((a) => filter === "all" || a.status === filter);

  return (
    <div>
      <PageTitle kicker={data.position.lab.name} title={data.position.title}>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen.mutate({ id, isOpen: !data.position.isOpen })}>
            {data.position.isOpen ? "Close applications" : "Reopen applications"}
          </Button>
          <Button variant="ghost" size="sm" asChild><Link href={`/positions/${id}`}>Public page</Link></Button>
        </div>
      </PageTitle>

      <div className="mb-6 flex gap-1 border-b-2 border-foreground/80">
        {(["applicants", "edit"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "-mb-0.5 rounded-t-sm border-2 border-b-0 px-4 py-2 text-sm font-semibold capitalize",
              tab === t ? "border-foreground/80 bg-card" : "border-transparent text-muted-foreground",
            )}
          >
            {t === "applicants" ? `Applicants (${data.applications.length})` : "Edit posting"}
          </button>
        ))}
      </div>

      {tab === "applicants" ? (
        <>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {(["all", ...REVIEW_STATES, "withdrawn"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-sm border px-2.5 py-1 font-mono text-[11px] font-bold uppercase",
                  filter === s ? "bg-foreground text-background" : "bg-card",
                )}
              >
                {s} ({s === "all" ? data.applications.length : data.applications.filter((a) => a.status === s).length})
              </button>
            ))}
          </div>
          {apps.length === 0 && <Empty>No applicants here yet.</Empty>}
          <div className="flex flex-col gap-4">
            {apps.map((a) => <ApplicantCard key={a.id} a={a} />)}
          </div>
        </>
      ) : (
        position && (
          <div className="mx-auto max-w-2xl">
            <Panel>
              <PositionForm
                initial={{
                  title: position.title,
                  description: position.description,
                  hoursPerWeek: position.hoursPerWeek,
                  compensation: position.compensation as "paid" | "credit" | "volunteer",
                  topics: position.topics.map((t) => t.name),
                }}
                submitLabel="Save changes"
                pending={update.isPending}
                error={update.error}
                onSubmit={(v) => update.mutate({ id, ...v })}
              />
            </Panel>
            <Button
              variant="destructive"
              className="mt-4"
              onClick={() => {
                if (confirm("Delete this position and all of its applications?")) remove.mutate({ id });
              }}
            >
              Delete position
            </Button>
          </div>
        )
      )}
    </div>
  );
}

function ApplicantCard({ a }: { a: Applicant }) {
  const supabase = createSupabaseComponentClient();
  const utils = api.useUtils();
  const [note, setNote] = useState(a.piNote ?? "");
  const review = api.applications.review.useMutation({
    onSuccess: () => utils.applications.forPosition.invalidate(),
  });
  const withdrawn = a.status === "withdrawn";

  return (
    <Panel className={cn("grid gap-4 md:grid-cols-[1fr_300px]", withdrawn && "opacity-60")}>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-2xl font-semibold">{a.student.name}</h3>
          <StatusStamp status={a.status} />
        </div>
        <p className="text-muted-foreground text-sm">
          {[a.student.department, a.student.classYear && `Class of ${a.student.classYear}`].filter(Boolean).join(" · ") || "No details"}
          {" · applied "}
          {a.createdAt.toLocaleDateString()}
        </p>
        <blockquote className="border-primary mt-3 border-l-4 pl-4 text-sm leading-relaxed whitespace-pre-line">
          {a.statement}
        </blockquote>
        {a.resumePath && (
          <a href={resumeUrl(supabase, a.resumePath)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold underline">
            <FileText className="size-4" /> Resume (PDF)
          </a>
        )}
      </div>
      {!withdrawn && (
        <div className="flex flex-col gap-2 md:border-l md:border-dashed md:pl-4">
          <p className="font-mono text-[10px] font-bold tracking-widest uppercase">Move to</p>
          <div className="grid grid-cols-2 gap-1.5">
            {REVIEW_STATES.map((s) => (
              <Button
                key={s}
                size="sm"
                variant={a.status === s ? "default" : "outline"}
                disabled={review.isPending}
                onClick={() => review.mutate({ id: a.id, status: s, piNote: note })}
                className="capitalize"
              >
                {s}
              </Button>
            ))}
          </div>
          <Textarea rows={3} placeholder="Note visible to the student (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <Button size="sm" variant="ghost" onClick={() => review.mutate({ id: a.id, status: a.status as (typeof REVIEW_STATES)[number], piNote: note })}>
            Save note
          </Button>
        </div>
      )}
    </Panel>
  );
}
