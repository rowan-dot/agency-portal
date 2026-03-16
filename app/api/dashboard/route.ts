import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getDashboardStats } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const stats = await getDashboardStats();
  return NextResponse.json({ success: true, stats });
}
