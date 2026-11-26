"use client";

import { useDeferredValue, useState } from "react";
import { Search } from "lucide-react";
import { Empty, PageTitle, PositionCard, TopicChip } from "@/components/bits";
import { api } from "@/utils/trpc/api";
import { cn } from "@/utils/cn";

const comps = [
  { value: null, label: "All" },
  { value: "paid", label: "Paid" },
  { value: "credit", label: "For credit" },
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
      <PageTitle title="Research Opportunities" subtitle="Browse open positions from labs across campus." />

      <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="relative">
          <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gray-400" />
          <input
            className="focus:border-brand focus:ring-brand/20 h-12 w-full rounded-full border border-gray-200 bg-gray-50 pr-4 pl-12 text-sm outline-none focus:bg-white focus:ring-4"
            placeholder="Search by title, lab, or department…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm font-medium text-gray-500">Type</span>
          {comps.map((c) => (
            <button
              key={c.label}
              onClick={() => setCompensation(c.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                compensation === c.value ? "bg-brand text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
        {topics && topics.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-gray-500">Topics</span>
            {topics.map((t) => (
              <TopicChip
                key={t.id}
                name={`${t.name} · ${t.openCount}`}
                active={topicIds.includes(t.id)}
                onClick={() => toggleTopic(t.id)}
              />
            ))}
          </div>
        )}
      </div>

      <p className="mb-4 text-sm text-gray-500">
        {positions ? `${positions.length} position${positions.length === 1 ? "" : "s"} found` : " "}
      </p>
      <div className="grid gap-6 md:grid-cols-2">
        {positions?.map((p) => <PositionCard key={p.id} p={p} />)}
      </div>
      {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
      {positions?.length === 0 && <Empty>No positions match those filters.</Empty>}
    </div>
  );
}
