import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { getAllInvoices, getInvoicesByClient, createInvoice, nextInvoiceNumber } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const invoices =
    session.role === "admin"
      ? await getAllInvoices()
      : await getInvoicesByClient(session.id);

  return NextResponse.json({ success: true, invoices });
}

export async function POST(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ success: false }, { status: 401 });
  }

  const body = await req.json();
  const { client_id, items, tax_rate = 21, due_date, notes, status = "draft" } = body;

  if (!client_id || !items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ success: false, error: "Klant en regels zijn verplicht" }, { status: 400 });
  }

  const subtotal = items.reduce(
    (s: number, i: { quantity: number; price: number }) => s + i.quantity * i.price,
    0
  );
  const tax_amount = (subtotal * tax_rate) / 100;
  const total = subtotal + tax_amount;

  const invoice = await createInvoice({
    client_id: Number(client_id),
    invoice_number: await nextInvoiceNumber(),
    items,
    subtotal,
    tax_rate,
    tax_amount,
    total,
    status,
    due_date,
    notes,
  });

  return NextResponse.json({ success: true, invoice }, { status: 201 });
}
