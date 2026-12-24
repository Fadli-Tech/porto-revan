import { Suspense } from "react";
import { connection } from "next/server";
import { readCmsData } from "@/lib/cms-store";
import { PortfolioLanding } from "@/components/PortfolioLanding";

async function PortfolioContent() {
  await connection();
  const cmsData = await readCmsData();
  return <PortfolioLanding initialData={cmsData} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div
          data-route-loading="true"
          className="min-h-screen bg-[#F5F5F4] flex items-center justify-center text-sm text-neutral-500"
        >
          Loading portfolio...
        </div>
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}
