import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getAllClients, createUser, findUserByEmail } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const clients = (await getAllClients()).map(({ password: _pw, ...c }) => c);
  return NextResponse.json({ success: true, clients });
}

export async function POST(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const body = await req.json();
  const { name, email, password, company, phone, address } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ success: false, error: "Naam, e-mail en wachtwoord zijn verplicht" }, { status: 400 });
  }

  if (await findUserByEmail(email)) {
    return NextResponse.json({ success: false, error: "E-mailadres al in gebruik" }, { status: 409 });
  }

  const user = await createUser({ name, email, password, company, phone, address, role: "client" });
  const { password: _pw, ...safe } = user;
  return NextResponse.json({ success: true, client: safe }, { status: 201 });
}
