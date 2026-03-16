import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { findUserById } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const user = await findUserById(session.id);
  if (!user) return NextResponse.json({ success: false }, { status: 401 });

  const { password: _pw, ...safe } = user;
  return NextResponse.json({ success: true, user: safe });
}
