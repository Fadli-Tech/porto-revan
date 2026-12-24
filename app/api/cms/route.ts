import { NextRequest, NextResponse } from "next/server";
import { readCmsData, writeCmsData } from "@/lib/cms-store";
import type { CmsData } from "@/lib/cms-types";

export async function GET() {
  try {
    const data = await readCmsData();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("Failed to read CMS data:", error);
    return NextResponse.json(
      { error: "Failed to load CMS data" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as CmsData;
    if (!body || !body.settings || !Array.isArray(body.projects)) {
      return NextResponse.json(
        { error: "Invalid CMS payload" },
        { status: 400 }
      );
    }
    const saved = await writeCmsData(body);
    return NextResponse.json(saved);
  } catch (error) {
    console.error("Failed to save CMS data:", error);
    return NextResponse.json(
      { error: "Failed to save CMS data" },
      { status: 500 }
    );
  }
}
