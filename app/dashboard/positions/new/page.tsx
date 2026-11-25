"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PageTitle, Panel } from "@/components/bits";
import { PositionForm } from "@/components/position-form";
import { api } from "@/utils/trpc/api";

export default function Page() {
  return (
    <Suspense>
      <NewPosition />
    </Suspense>
  );
}

function NewPosition() {
  const router = useRouter();
  const labId = Number(useSearchParams().get("lab"));
  const utils = api.useUtils();
  const { data: lab } = api.labs.byId.useQuery({ id: labId }, { enabled: labId > 0 });
  const create = api.positions.create.useMutation({
    onSuccess: async ({ id }) => {
      await utils.invalidate();
      router.push(`/positions/${id}`);
    },
  });

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle kicker={lab?.name ?? "Lab desk"} title="Post a position" />
      <Panel>
        <PositionForm
          submitLabel="Publish position"
          pending={create.isPending}
          error={create.error}
          onSubmit={(v) => create.mutate({ ...v, labId })}
        />
      </Panel>
    </div>
  );
}
