import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import {
  getMessagesBetween,
  getAllMessages,
  createMessage,
  markMessagesRead,
  getAllClients,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const url = new URL(req.url);

  if (session.role === "admin") {
    const withId = url.searchParams.get("with");
    if (withId) {
      const msgs = await getMessagesBetween(session.id, Number(withId));
      await markMessagesRead(session.id, Number(withId));
      return NextResponse.json({ success: true, messages: msgs });
    }
    // Return list of clients with last message
    const clients = await getAllClients();
    const allMsgs = await getAllMessages();
    const threads = clients.map((c) => {
      const msgs = allMsgs
        .filter(
          (m) =>
            (m.from_id === c.id || m.to_id === c.id)
        )
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      const unread = allMsgs.filter(
        (m) => m.from_id === c.id && m.to_id === session.id && !m.read
      ).length;

      return {
        client: { id: c.id, name: c.name, company: c.company },
        last_message: msgs[0] ?? null,
        unread,
      };
    });
    return NextResponse.json({ success: true, threads });
  } else {
    // Client: get messages with admin (id 1)
    const adminId = 1;
    const msgs = await getMessagesBetween(session.id, adminId);
    await markMessagesRead(session.id, adminId);
    return NextResponse.json({ success: true, messages: msgs });
  }
}

export async function POST(req: NextRequest) {
  const session = await getUserFromRequest(req);
  if (!session) return NextResponse.json({ success: false }, { status: 401 });

  const body = await req.json();
  const { to_id, content } = body;

  if (!content?.trim()) {
    return NextResponse.json({ success: false, error: "Bericht mag niet leeg zijn" }, { status: 400 });
  }

  const toId = session.role === "client" ? 1 : Number(to_id);

  const message = await createMessage({
    from_id: session.id,
    to_id: toId,
    content: content.trim(),
  });

  return NextResponse.json({ success: true, message }, { status: 201 });
}
