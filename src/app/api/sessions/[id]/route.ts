import { NextRequest, NextResponse } from "next/server";
import { getSession, getMessages } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = getSession(id);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }
    const messages = getMessages(id);
    return NextResponse.json({ session, messages });
  } catch (error) {
    console.error("Get session error:", error);
    return NextResponse.json({ error: "Failed to get session" }, { status: 500 });
  }
}
