import { Suspense } from "react";
import { connection } from "next/server";
import { readCmsData } from "@/lib/cms-store";
import { ContactPageClient } from "@/components/ContactPageClient";

async function ContactLoader() {
  await connection();
  const cms = await readCmsData();
  return <ContactPageClient data={cms} />;
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div
          data-route-loading="true"
          className="min-h-screen bg-[#F5F5F4] flex items-center justify-center text-sm text-neutral-500"
        >
          Loading contact...
        </div>
      }
    >
      <ContactLoader />
    </Suspense>
  );
}
