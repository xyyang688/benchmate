"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { GraduationCap, Microscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Panel, errorText } from "@/components/bits";
import { createSupabaseComponentClient } from "@/utils/supabase/clients/component";
import { api } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

const roles = [
  { value: "student", label: "I'm a student", hint: "Looking for research", Icon: GraduationCap },
  { value: "pi", label: "I run a lab", hint: "Faculty / PI", Icon: Microscope },
] as const;

export default function SignUpPage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createSupabaseComponentClient();
  const apiUtils = api.useUtils();
  const createProfile = api.profiles.create.useMutation();

  // "I run a lab" on the home page links here with ?role=pi.
  const [role, setRole] = useState<"student" | "pi">(
    searchParams.get("role") === "pi" ? "pi" : "student",
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registered, setRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // True when the visitor already has a login but never finished creating a profile.
  const [resuming, setResuming] = useState(false);

  // If a session already exists (sign-up was interrupted before the profile was
  // created), skip the auth step and only ask for the name and role. If the
  // session belongs to an account that no longer exists, clear it.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) return;
      const { data, error } = await supabase.auth.getUser();
      if (cancelled) return;
      if (error || !data.user) {
        await supabase.auth.signOut({ scope: "local" });
        return;
      }
      setEmail(data.user.email ?? "");
      setRegistered(true);
      setResuming(true);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = async () => {
    setBusy(true);
    setError(null);
    try {
      if (!registered) {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) {
          throw new Error("Turn off “Confirm email” in Supabase Auth settings, then try again.");
        }
        setRegistered(true);
      }
      await createProfile.mutateAsync({ name: name.trim(), role });
      await apiUtils.invalidate();
      router.push(role === "pi" ? "/dashboard/labs/new" : "/profile");
      router.refresh();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-6 max-w-lg">
      <h1 className="font-display mb-2 text-4xl font-semibold text-gray-900">Create your account</h1>
      <p className="mb-6 text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="text-brand hover:text-navy font-semibold">
          Sign in
        </Link>
      </p>
      <Panel>
        {resuming && (
          <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            You are signed in, but your profile was never created. Pick a role and enter your name to finish.
          </p>
        )}
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void signUp();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label, hint, Icon }) => (
              <button
                key={value}
                type="button"
                disabled={registered && !resuming}
                onClick={() => setRole(value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-colors",
                  role === value ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-gray-200 hover:border-brand/50",
                )}
              >
                <Icon className="text-brand size-5" />
                <span className="font-semibold">{label}</span>
                <span className="text-gray-500 text-xs">{hint}</span>
              </button>
            ))}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "pi" ? "Dr. Jane Tar Heel" : "Rameses Ram"} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required disabled={registered} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@unc.edu" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" minLength={6} required disabled={registered} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <Button type="submit" className="mt-2 w-full" disabled={busy}>{busy ? "Creating…" : resuming ? "Finish setup" : "Create account"}</Button>
        </form>
      </Panel>
    </div>
  );
}
