"use client";

import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Empty, PageTitle, PositionCard, TopicChip } from "@/components/bits";
import { api } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

const comps = [
  { value: null, label: "Any" },
  { value: "paid", label: "Paid" },
  { value: "credit", label: "Credit" },
  { value: "volunteer", label: "Volunteer" },
] as const;

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [topicIds, setTopicIds] = useState<number[]>([]);
  const [compensation, setCompensation] = useState<"paid" | "credit" | "volunteer" | null>(null);
  const deferredQuery = useDeferredValue(query);

  const { data: topics } = api.topics.list.useQuery();
  const { data: positions, isLoading } = api.positions.search.useQuery({
    query: deferredQuery,
    topicIds,
    compensation,
  });

  const toggleTopic = (id: number) =>
    setTopicIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <div>
      <PageTitle kicker="The board" title="Open positions">
        <span className="font-mono text-sm">{positions?.length ?? "–"} results</span>
      </PageTitle>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-6">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-2.5 left-2.5 size-4" />
            <Input
              className="pl-8"
              placeholder="Search title, lab, dept…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div>
            <p className="mb-2 font-mono text-xs font-bold tracking-widest uppercase">Compensation</p>
            <div className="flex flex-wrap gap-1.5">
              {comps.map((c) => (
                <button
                  key={c.label}
                  onClick={() => setCompensation(c.value)}
                  className={cn(
                    "rounded-sm border px-2.5 py-1 text-xs font-semibold",
                    compensation === c.value ? "bg-primary text-primary-foreground border-primary" : "bg-card",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 font-mono text-xs font-bold tracking-widest uppercase">Topics</p>
            <div className="flex flex-wrap gap-1.5">
              {topics?.map((t) => (
                <TopicChip
                  key={t.id}
                  name={`${t.name} (${t.openCount})`}
                  active={topicIds.includes(t.id)}
                  onClick={() => toggleTopic(t.id)}
                />
              ))}
              {topics?.length === 0 && <p className="text-muted-foreground text-xs">No topics yet.</p>}
            </div>
          </div>
        </aside>

        <div className="grid content-start gap-5 md:grid-cols-2">
          {positions?.map((p) => <PositionCard key={p.id} p={p} />)}
          {isLoading && <p className="text-muted-foreground text-sm">Loading…</p>}
          {positions?.length === 0 && (
            <div className="md:col-span-2">
              <Empty>No positions match those filters.</Empty>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
