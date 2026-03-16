import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { findProjectById, updateProject, deleteProject } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const { id } = await params;
  const project = await findProjectById(Number(id));
  if (!project) return NextResponse.json({ success: false, error: "Project niet gevonden" }, { status: 404 });

  if (session.role === "client" && project.client_id !== session.id) {
    return NextResponse.json({ success: false }, { status: 403 });
  }

  return NextResponse.json({ success: true, project });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const updated = await updateProject(Number(id), body);
  if (!updated) return NextResponse.json({ success: false, error: "Project niet gevonden" }, { status: 404 });

  return NextResponse.json({ success: true, project: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const ok = await deleteProject(Number(id));
  if (!ok) return NextResponse.json({ success: false, error: "Project niet gevonden" }, { status: 404 });

  return NextResponse.json({ success: true });
}
