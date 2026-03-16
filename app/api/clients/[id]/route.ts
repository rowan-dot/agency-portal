import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { findUserById, updateUser, deleteUser } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const user = await findUserById(Number(id));
  if (!user || user.role !== "client") {
    return NextResponse.json({ success: false, error: "Klant niet gevonden" }, { status: 404 });
  }

  const { password: _pw, ...safe } = user;
  return NextResponse.json({ success: true, client: safe });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const updated = await updateUser(Number(id), body);
  if (!updated) return NextResponse.json({ success: false, error: "Klant niet gevonden" }, { status: 404 });

  const { password: _pw, ...safe } = updated;
  return NextResponse.json({ success: true, client: safe });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const ok = await deleteUser(Number(id));
  if (!ok) return NextResponse.json({ success: false, error: "Klant niet gevonden" }, { status: 404 });

  return NextResponse.json({ success: true });
}
