import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { readCmsData } from "@/lib/cms-store";
import { ProjectDetailClient } from "@/components/ProjectDetailClient";

async function ProjectDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const cms = await readCmsData();
  const project = cms.projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailClient project={project} ownerName={cms.settings.shortName} />
  );
}

export default function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          data-route-loading="true"
          className="min-h-screen bg-[#F5F5F4] flex items-center justify-center text-sm text-neutral-500"
        >
          Loading project...
        </div>
      }
    >
      <ProjectDetailLoader params={params} />
    </Suspense>
  );
}
