"use client";

import { useState, useEffect, useRef } from "react";

interface Message {
  id: number;
  from_id: number;
  to_id: number;
  content: string;
  read: boolean;
  created_at: string;
}

export default function ClientMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [myId, setMyId] = useState<number>(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadMessages() {
    const res = await fetch("/api/messages");
    const data = await res.json();
    if (data.success) setMessages(data.messages);
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => { if (d.success) setMyId(d.user.id); });
    loadMessages();

    // Poll every 10 seconds
    const interval = setInterval(loadMessages, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!newMsg.trim()) return;
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: newMsg }),
    });
    setNewMsg("");
    loadMessages();
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "short" });
  }

  const agencyName = process.env.NEXT_PUBLIC_AGENCY_NAME ?? "WebBureau";

  return (
    <div className="p-8 flex flex-col" style={{ height: "calc(100vh - 0px)" }}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Berichten</h1>
        <p className="text-slate-500 text-sm">Gesprek met {agencyName}</p>
      </div>

      <div className="flex-1 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden min-h-0">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-slate-800">{agencyName}</p>
            <p className="text-xs text-green-500">Online</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">Nog geen berichten.</p>
              <p className="text-slate-400 text-sm">Stuur een bericht naar uw bureau.</p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from_id === myId ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
                  m.from_id === myId
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-slate-100 text-slate-800 rounded-bl-sm"
                }`}
              >
                {m.from_id !== myId && (
                  <p className="text-xs font-semibold text-blue-600 mb-1">{agencyName}</p>
                )}
                <p>{m.content}</p>
                <p className={`text-xs mt-1 ${m.from_id === myId ? "text-blue-200" : "text-slate-400"}`}>
                  {formatDate(m.created_at)} {formatTime(m.created_at)}
                </p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-200 flex gap-3">
          <input
            type="text"
            className="input flex-1"
            placeholder="Typ een bericht..."
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button onClick={send} className="btn-primary px-5">
            Stuur
          </button>
        </div>
      </div>
    </div>
  );
}
