"use client";

import { Zap, LogOut, Trash2, MessageSquare } from "lucide-react";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

interface Props {
  username: string;
  fullName: string;
  messages: Message[];
  onLogout: () => void;
  onClear: () => void;
}

function groupByDate(messages: Message[]) {
  const groups: Record<string, Message[]> = {};
  messages.filter((m) => m.role === "user").forEach((m) => {
    const date = m.createdAt
      ? new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
      : "Today";
    if (!groups[date]) groups[date] = [];
    groups[date].push(m);
  });
  return groups;
}

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function Sidebar({ username, fullName, messages, onLogout, onClear }: Props) {
  const groups = groupByDate(messages);
  const hasHistory = Object.keys(groups).length > 0;

  return (
    <aside className="w-60 bg-slate-900 flex flex-col h-full flex-shrink-0">
      {/* Brand */}
      <div className="px-4 pt-5 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm tracking-tight">Personal Chatbot</span>
        </div>
        {/* User card */}
        <div className="bg-slate-800 rounded-xl p-3 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-900 flex items-center justify-center text-blue-300 text-xs font-bold">
            {initials(fullName)}
          </div>
          <div className="overflow-hidden">
            <div className="text-slate-200 text-xs font-semibold truncate">{fullName.split(" ")[0]}</div>
            <div className="text-slate-500 text-xs">@{username}</div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="flex items-center gap-1.5 mb-2 px-1">
          <MessageSquare size={12} className="text-slate-500" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">History</span>
        </div>

        {!hasHistory && (
          <p className="text-xs text-slate-600 px-1 mt-2">No conversations yet.</p>
        )}

        {Object.entries(groups).map(([date, msgs]) => (
          <div key={date} className="mb-3">
            <div className="text-xs text-slate-600 px-1 mb-1">{date}</div>
            {msgs.map((m, i) => (
              <div
                key={i}
                className="text-xs text-slate-400 px-2 py-1.5 rounded-lg hover:bg-slate-800 cursor-default truncate"
              >
                {m.content.slice(0, 45)}{m.content.length > 45 ? "…" : ""}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="px-3 pb-4 pt-2 border-t border-slate-800 flex gap-2">
        <button
          onClick={onClear}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-slate-800/80 rounded-xl transition"
        >
          <Trash2 size={13} /> Clear
        </button>
        <button
          onClick={onLogout}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition"
        >
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </aside>
  );
}
