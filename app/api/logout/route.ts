import { NextResponse } from "next/server";
import { DeleteSessionCookie } from "@/lib/session";

export async function POST() {
  await DeleteSessionCookie();
  return NextResponse.json({ ok: true });
}
