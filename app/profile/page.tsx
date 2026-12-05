"use client";

import { useRef, useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageTitle, Panel, errorText } from "@/components/bits";
import FinishSetup from "@/components/finish-setup";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { resumeUrl, uploadResumeToSupabase } from "@/utils/supabase/storage";
import { api, type RouterOutputs } from "@/utils/trpc/api";

type Me = NonNullable<RouterOutputs["profiles"]["me"]>;

export default function ProfilePage() {
  const { data: me, isLoading } = api.profiles.me.useQuery();
  if (isLoading) return <p className="text-gray-500">Loading…</p>;
  if (!me) return <FinishSetup />;
  return <ProfileEditor me={me} />;
}

function ProfileEditor({ me }: { me: Me }) {
  const supabase = createSupabaseComponentClient();
  const utils = api.useUtils();
  const update = api.profiles.update.useMutation({ onSuccess: () => utils.profiles.me.invalidate() });
  const setResume = api.profiles.setResume.useMutation({ onSuccess: () => utils.profiles.me.invalidate() });

  const [form, setForm] = useState({
    name: me.name,
    department: me.department ?? "",
    classYear: me.classYear ?? "",
    bio: me.bio ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isStudent = me.role === "student";

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (file.type !== "application/pdf") return setUploadError("Please choose a PDF.");
    if (file.size > 5 * 1024 * 1024) return setUploadError("PDF must be under 5 MB.");
    setUploading(true);
    try {
      const path = await uploadResumeToSupabase(supabase, { id: me.id }, file);
      await setResume.mutateAsync({ resumePath: path });
    } catch (e) {
      setUploadError(errorText(e));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      <PageTitle kicker={isStudent ? "Student" : "Principal investigator"} title="Your profile" />
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <Panel>
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              update.mutate(form, { onSuccess: () => setSaved(true) });
            }}
            onChange={() => setSaved(false)}
          >
            <div className="grid gap-1.5">
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="dept">{isStudent ? "Major" : "Department"}</Label>
                <Input id="dept" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder={isStudent ? "Computer Science" : "Biology"} />
              </div>
              {isStudent && (
                <div className="grid gap-1.5">
                  <Label htmlFor="year">Class year</Label>
                  <Input id="year" value={form.classYear} onChange={(e) => setForm({ ...form, classYear: e.target.value })} placeholder="2028" />
                </div>
              )}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="bio">{isStudent ? "About you & research interests" : "Bio"}</Label>
              <Textarea id="bio" rows={6} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            {update.error && <p className="text-red-600 text-sm">{errorText(update.error)}</p>}
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving…" : "Save profile"}</Button>
              {saved && <span className="text-sm font-semibold text-green-600">Saved ✓</span>}
            </div>
          </form>
        </Panel>

        {isStudent && (
          <Panel className="flex flex-col gap-3 self-start">
            <h2 className="text-lg font-bold text-gray-900">Resume</h2>
            <p className="text-gray-500 text-sm">
              Attached to every new application. PDF, up to 5 MB.
            </p>
            {me.resumePath ? (
              <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
                <FileText className="size-4" />
                <a href={resumeUrl(supabase, me.resumePath)} target="_blank" rel="noreferrer" className="text-brand flex-1 font-semibold">
                  View current resume
                </a>
                <Button variant="ghost" size="icon" title="Remove" onClick={() => setResume.mutate({ resumePath: null })}>
                  <Trash2 />
                </Button>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No resume uploaded yet.</p>
            )}
            <input ref={fileRef} type="file" accept="application/pdf" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            <Button variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <Upload /> {uploading ? "Uploading…" : me.resumePath ? "Replace PDF" : "Upload PDF"}
            </Button>
            {uploadError && <p className="text-red-600 text-sm">{uploadError}</p>}
          </Panel>
        )}
      </div>
    </div>
  );
}
