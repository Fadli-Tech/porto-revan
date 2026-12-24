import { Suspense } from "react";
import { connection } from "next/server";
import { readCmsData } from "@/lib/cms-store";
import { WorksPageClient } from "@/components/WorksPageClient";

async function WorksLoader() {
  await connection();
  const cms = await readCmsData();
  return <WorksPageClient data={cms} />;
}

export default function WorksPage() {
  return (
    <Suspense
      fallback={
        <div
          data-route-loading="true"
          className="min-h-screen bg-[#F5F5F4] flex items-center justify-center text-sm text-neutral-500"
        >
          Loading works...
        </div>
      }
    >
      <WorksLoader />
    </Suspense>
  );
}
