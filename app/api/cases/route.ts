import { NextRequest, NextResponse } from "next/server";
import { searchCases } from "@/lib/courtlistener";
import { SearchParams } from "@/lib/types";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  const params: SearchParams = {
    query: sp.get("q") ?? "",
    dateFrom: sp.get("dateFrom") ?? "",
    dateTo: sp.get("dateTo") ?? "",
  };

  const cursor = sp.get("cursor") ?? undefined;

  try {
    const result = await searchCases(params, cursor);
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch cases" }, { status: 502 });
  }
}
