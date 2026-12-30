import { NextRequest, NextResponse } from "next/server";
import { checkReadiness } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const check = request.nextUrl.searchParams.get("check");

  if (check === "ready") {
    const result = await checkReadiness();
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }

  return NextResponse.json(
    {
      status: "ok",
      check: "liveness",
      service: "thirukailash-portfolio",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
