import { NextResponse } from "next/server";
import { getPublicCategories } from "@/lib/catalog-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const mapped = await getPublicCategories();

    return NextResponse.json(mapped, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Categories API error:", error);
    return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
  }
}
