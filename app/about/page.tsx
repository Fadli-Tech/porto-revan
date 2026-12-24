import { Suspense } from "react";
import { connection } from "next/server";
import { readCmsData } from "@/lib/cms-store";
import { AboutPageClient } from "@/components/AboutPageClient";

async function AboutLoader() {
  await connection();
  const cms = await readCmsData();
  return <AboutPageClient data={cms} />;
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div
          data-route-loading="true"
          className="min-h-screen bg-[#F5F5F4] flex items-center justify-center text-sm text-neutral-500"
        >
          Loading about...
        </div>
      }
    >
      <AboutLoader />
    </Suspense>
  );
}
