import { NextResponse } from "next/server";
import { syncConnection } from "@/lib/sync";

export async function POST(_request: Request, context: { params: Promise<{ connectionId: string }> }) {
  try {
    const { connectionId } = await context.params;
    return NextResponse.json(await syncConnection(connectionId));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Synchronisierung fehlgeschlagen" }, { status: 500 });
  }
}
