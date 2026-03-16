import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { findInvoiceById, updateInvoice, deleteInvoice } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const { id } = await params;
  const invoice = await findInvoiceById(Number(id));
  if (!invoice) return NextResponse.json({ success: false, error: "Factuur niet gevonden" }, { status: 404 });

  if (session.role === "client" && invoice.client_id !== session.id) {
    return NextResponse.json({ success: false }, { status: 403 });
  }

  return NextResponse.json({ success: true, invoice });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  // Recalculate totals if items changed
  if (body.items) {
    const subtotal = body.items.reduce(
      (s: number, i: { quantity: number; price: number }) => s + i.quantity * i.price,
      0
    );
    const tax_rate = body.tax_rate ?? 21;
    body.subtotal = subtotal;
    body.tax_amount = (subtotal * tax_rate) / 100;
    body.total = subtotal + body.tax_amount;
  }

  const updated = await updateInvoice(Number(id), body);
  if (!updated) return NextResponse.json({ success: false, error: "Factuur niet gevonden" }, { status: 404 });

  return NextResponse.json({ success: true, invoice: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const { id } = await params;
  const ok = await deleteInvoice(Number(id));
  if (!ok) return NextResponse.json({ success: false, error: "Factuur niet gevonden" }, { status: 404 });

  return NextResponse.json({ success: true });
}
