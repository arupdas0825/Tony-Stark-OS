import { NextResponse } from "next/server";
import { getProviderStatusList } from "@/server/ai/provider-status";

export async function GET() {
  const providers = getProviderStatusList().map(({ id, status }) => ({
    id,
    status,
  }));

  return NextResponse.json(
    {
      status: "ok",
      app: "TONY STARK OS",
      phase: "phase-1-frontend",
      providers,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
