/**
 * Helpers for the `resumes` Supabase Storage bucket.
 */

import { Subject } from "@/server/models/auth";
import { SupabaseClient } from "@supabase/supabase-js";

export const RESUME_BUCKET = "resumes";

export const uploadResumeToSupabase = async (
  supabase: SupabaseClient,
  subject: Subject,
  file: File,
) => {
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    .upload(`${subject.id}/${crypto.randomUUID()}.pdf`, file, {
      contentType: "application/pdf",
    });
  if (error) throw error;
  return data.path;
};

export const resumeUrl = (supabase: SupabaseClient, path: string) =>
  supabase.storage.from(RESUME_BUCKET).getPublicUrl(path).data.publicUrl;
