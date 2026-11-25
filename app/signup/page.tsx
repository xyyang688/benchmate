"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const router = useRouter();
  const supabase = createSupabaseComponentClient();
  const apiUtils = api.useUtils();
  const createProfile = api.profiles.create.useMutation();

  const [role, setRole] = useState<"student" | "pi">("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registered, setRegistered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
      <h1 className="mb-2 text-4xl font-semibold">Pull up a stool.</h1>
      <p className="text-muted-foreground mb-6 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground font-semibold underline underline-offset-4">
          Sign in
        </Link>
      </p>
      <Panel>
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
                disabled={registered}
                onClick={() => setRole(value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-md border-2 p-3 text-left transition-colors",
                  role === value ? "border-primary bg-primary/10" : "border-border hover:border-foreground",
                )}
              >
                <Icon className="text-primary size-5" />
                <span className="font-semibold">{label}</span>
                <span className="text-muted-foreground text-xs">{hint}</span>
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
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create account"}</Button>
        </form>
      </Panel>
    </div>
  );
}
