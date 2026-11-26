"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TopicChip, errorText } from "@/components/bits";
import { cn } from "@/utils/cn";

export type PositionFormValues = {
  title: string;
  description: string;
  hoursPerWeek: number;
  compensation: "paid" | "credit" | "volunteer";
  topics: string[];
};

/** Shared create/edit form for a research position. */
export function PositionForm({
  initial,
  submitLabel,
  pending,
  error,
  onSubmit,
}: {
  initial?: PositionFormValues;
  submitLabel: string;
  pending: boolean;
  error: unknown;
  onSubmit: (v: PositionFormValues) => void;
}) {
  const [v, setV] = useState<PositionFormValues>(
    initial ?? { title: "", description: "", hoursPerWeek: 8, compensation: "credit", topics: [] },
  );
  const [topicDraft, setTopicDraft] = useState("");

  const addTopic = () => {
    const t = topicDraft.trim();
    if (t && !v.topics.some((x) => x.toLowerCase() === t.toLowerCase()) && v.topics.length < 8) {
      setV({ ...v, topics: [...v.topics, t] });
    }
    setTopicDraft("");
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(v);
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="title">Title</Label>
        <Input id="title" required minLength={3} value={v.title} onChange={(e) => setV({ ...v, title: e.target.value })} placeholder="Undergraduate Research Assistant — Data Pipelines" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="desc">Description</Label>
        <Textarea id="desc" rows={8} required minLength={10} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} placeholder="What will the student do? What skills are helpful?" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="hours">Hours per week</Label>
          <Input id="hours" type="number" min={1} max={40} required value={v.hoursPerWeek} onChange={(e) => setV({ ...v, hoursPerWeek: Number(e.target.value) })} />
        </div>
        <div className="grid gap-1.5">
          <Label>Compensation</Label>
          <div className="flex gap-1.5">
            {(["paid", "credit", "volunteer"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setV({ ...v, compensation: c })}
                className={cn(
                  "flex-1 rounded-full border px-2 py-2 text-xs font-semibold capitalize transition-colors",
                  v.compensation === c ? "bg-brand text-white border-brand" : "bg-white border-gray-200 text-gray-600 hover:border-brand/50",
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="topic">Topics (press Enter to add, up to 8)</Label>
        <Input
          id="topic"
          value={topicDraft}
          onChange={(e) => setTopicDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              addTopic();
            }
          }}
          placeholder="Machine Learning"
        />
        <div className="flex flex-wrap gap-1.5">
          {v.topics.map((t) => (
            <TopicChip key={t} name={`${t} ×`} active onClick={() => setV({ ...v, topics: v.topics.filter((x) => x !== t) })} />
          ))}
        </div>
      </div>
      {Boolean(error) && <p className="text-red-600 text-sm">{errorText(error)}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
