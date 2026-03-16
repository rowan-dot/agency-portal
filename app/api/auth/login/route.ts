import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { findUserByEmail } from "@/lib/db";
import { signToken, cookieName } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ success: false, error: "Vul alle velden in" }, { status: 400 });
  }

  const user = await findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return NextResponse.json({ success: false, error: "Onjuist e-mailadres of wachtwoord" }, { status: 401 });
  }

  const token = await signToken({ id: user.id, email: user.email, name: user.name, role: user.role });

  const res = NextResponse.json({ success: true, role: user.role, name: user.name });
  res.cookies.set(cookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return res;
}
