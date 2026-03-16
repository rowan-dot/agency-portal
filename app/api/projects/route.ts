import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getAllProjects, getProjectsByClient, createProject } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const projects =
    session.role === "admin"
      ? await getAllProjects()
      : await getProjectsByClient(session.id);

  return NextResponse.json({ success: true, projects });
}

export async function POST(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const body = await req.json();
  const { client_id, name, description, status, website_url, start_date, deadline } = body;

  if (!client_id || !name) {
    return NextResponse.json({ success: false, error: "Klant en projectnaam zijn verplicht" }, { status: 400 });
  }

  const project = await createProject({
    client_id: Number(client_id),
    name,
    description,
    status: status ?? "planning",
    website_url,
    start_date,
    deadline,
  });

  return NextResponse.json({ success: true, project }, { status: 201 });
}
