"use client";

import { useState, useEffect, useRef } from "react";

interface Thread {
  client: { id: number; name: string; company?: string };
  last_message: { content: string; created_at: string; from_id: number } | null;
  unread: number;
}

interface Message {
  id: number;
  from_id: number;
  to_id: number;
  content: string;
  read: boolean;
  created_at: string;
}

export default function AdminMessagesPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selected, setSelected] = useState<Thread["client"] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [myId, setMyId] = useState<number>(1);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function loadThreads() {
    const res = await fetch("/api/messages");
    const data = await res.json();
    if (data.success) setThreads(data.threads);
  }

  async function loadMessages(clientId: number) {
    const res = await fetch(`/api/messages?with=${clientId}`);
    const data = await res.json();
    if (data.success) setMessages(data.messages);
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => { if (d.success) setMyId(d.user.id); });
    loadThreads();
  }, []);

  useEffect(() => {
    if (selected) loadMessages(selected.id);
  }, [selected]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!newMsg.trim() || !selected) return;
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to_id: selected.id, content: newMsg }),
    });
    setNewMsg("");
    loadMessages(selected.id);
    loadThreads();
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" });
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "short" });
  }

  return (
    <div className="p-8 h-screen flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Berichten</h1>
        <p className="text-slate-500 text-sm">Communiceer met je klanten</p>
      </div>

      <div className="flex flex-1 gap-6 min-h-0">
        {/* Threads list */}
        <div className="w-72 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden shrink-0">
          <div className="px-4 py-3 border-b border-slate-200">
            <p className="text-sm font-semibold text-slate-700">Gesprekken</p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {threads.length === 0 && (
              <p className="text-slate-400 text-sm p-4">Geen klanten nog.</p>
            )}
            {threads.map((t) => (
              <button
                key={t.client.id}
                onClick={() => setSelected(t.client)}
                className={`w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-100 transition-colors ${
                  selected?.id === t.client.id ? "bg-blue-50" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0 text-slate-600 text-sm font-medium">
                      {t.client.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{t.client.name}</p>
                      {t.client.company && <p className="text-xs text-slate-400 truncate">{t.client.company}</p>}
                    </div>
                  </div>
                  {t.unread > 0 && (
                    <span className="bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                      {t.unread}
                    </span>
                  )}
                </div>
                {t.last_message && (
                  <p className="text-xs text-slate-400 mt-1 truncate pl-10">
                    {t.last_message.content}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat window */}
        <div className="flex-1 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-slate-400">
              <p>Selecteer een klant om te chatten</p>
            </div>
          ) : (
            <>
              <div className="px-6 py-4 border-b border-slate-200">
                <p className="font-semibold text-slate-800">{selected.name}</p>
                {selected.company && <p className="text-xs text-slate-400">{selected.company}</p>}
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-3">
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
                      <p>{m.content}</p>
                      <p className={`text-xs mt-1 ${m.from_id === myId ? "text-blue-200" : "text-slate-400"}`}>
                        {formatDate(m.created_at)} {formatTime(m.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="p-4 border-t border-slate-200 flex gap-3">
                <input
                  type="text"
                  className="input flex-1"
                  placeholder="Typ een bericht..."
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                />
                <button onClick={send} className="btn-primary px-5">
                  Stuur
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
