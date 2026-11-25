"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageTitle, Panel, errorText } from "@/components/bits";
import { api } from "@/utils/trpc/api";

export default function Page() {
  return (
    <Suspense>
      <LabForm />
    </Suspense>
  );
}

/** Creates a lab, or edits one when `?edit=<id>` is present. */
function LabForm() {
  const editId = Number(useSearchParams().get("edit")) || null;
  const existing = api.labs.byId.useQuery({ id: editId ?? 0 }, { enabled: editId !== null });
  if (editId && !existing.data) return <p className="text-muted-foreground">Loading…</p>;
  const lab = existing.data;
  return (
    <LabFormInner
      editId={editId}
      initial={
        lab
          ? { name: lab.name, department: lab.department, summary: lab.summary, website: lab.website ?? "" }
          : { name: "", department: "", summary: "", website: "" }
      }
    />
  );
}

type LabFields = { name: string; department: string; summary: string; website: string };

function LabFormInner({ editId, initial }: { editId: number | null; initial: LabFields }) {
  const router = useRouter();
  const utils = api.useUtils();
  const [form, setForm] = useState<LabFields>(initial);

  const done = async () => {
    await utils.labs.invalidate();
    router.push("/dashboard");
  };
  const create = api.labs.create.useMutation({ onSuccess: done });
  const update = api.labs.update.useMutation({ onSuccess: done });
  const remove = api.labs.remove.useMutation({ onSuccess: done });
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error ?? remove.error;

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle kicker="Lab desk" title={editId ? "Edit lab" : "Register your lab"} />
      <Panel>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (editId) update.mutate({ id: editId, ...form });
            else create.mutate(form);
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="name">Lab name</Label>
            <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Computational Vision Group" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="dept">Department</Label>
            <Input id="dept" required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Computer Science" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="summary">What does your lab study?</Label>
            <Textarea id="summary" rows={6} required minLength={10} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="web">Website (optional)</Label>
            <Input id="web" type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://" />
          </div>
          {error && <p className="text-destructive text-sm">{errorText(error)}</p>}
          <div className="flex justify-between gap-2">
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : editId ? "Save changes" : "Create lab"}</Button>
            {editId && (
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (confirm("Delete this lab and all of its positions?")) remove.mutate({ id: editId });
                }}
              >
                Delete lab
              </Button>
            )}
          </div>
        </form>
      </Panel>
    </div>
  );
}
