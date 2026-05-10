"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import MessageBubble from "@/components/MessageBubble";
import TypingIndicator from "@/components/TypingIndicator";
import { Send, Zap } from "lucide-react";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

const STARTERS = [
  "Explain how JWT authentication works",
  "Write a binary search in Java",
  "What is Spring Boot and why use it?",
  "Explain React hooks with examples",
];

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function ChatPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  // Load chat history on mount
  useEffect(() => {
    if (user && !historyLoaded) {
      api.get("/api/chat/history")
        .then((res) => {
          setMessages(res.data);
          setHistoryLoaded(true);
        })
        .catch(() => setHistoryLoaded(true));
    }
  }, [user, historyLoaded]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || sending) return;
    setInput("");

    const userMsg: Message = {
      role: "user",
      content: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await api.post("/api/chat/send", { message: text.trim() });
      const aiMsg: Message = {
        role: "assistant",
        content: res.data.reply,
        createdAt: res.data.timestamp,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Could not reach the server. Make sure the Spring Boot backend is running on port 8080.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [sending]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleClear = async () => {
    if (!confirm("Clear all chat history?")) return;
    await api.delete("/api/chat/history");
    setMessages([]);
  };

  if (authLoading || !user) return null;

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar
        username={user.username}
        fullName={user.fullName}
        messages={messages}
        onLogout={logout}
        onClear={handleClear}
      />

      {/* Main chat area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
              <Zap size={15} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900">AI Assistant</h1>
              <p className="text-xs text-slate-400">InclusionAI: Ring-2.6-1T · Spring Boot + Next.js</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span className="text-slate-500">Online</span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {messages.length === 0 && !sending && (
            <div className="flex flex-col items-center justify-center h-full text-center gap-5 pb-16">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-violet-100 flex items-center justify-center">
                <Zap size={28} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-1">
                  Hello, {user.fullName.split(" ")[0]}!
                </h2>
                <p className="text-sm text-slate-500">Ask me anything. Your chat history is saved.</p>
              </div>
              <div className="grid grid-cols-2 gap-2 max-w-md w-full">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-left text-xs text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <MessageBubble
              key={msg.id ?? i}
              message={msg}
              userInitials={initials(user.fullName)}
            />
          ))}

          {sending && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-slate-200 px-5 py-4 flex-shrink-0">
          <div className="flex items-end gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message AI… (Enter to send, Shift+Enter for newline)"
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none max-h-32 leading-relaxed"
              style={{ overflowY: "auto" }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || sending}
              className="w-9 h-9 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 flex items-center justify-center transition flex-shrink-0"
            >
              <Send size={15} className="text-white" />
            </button>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">
            LLM Chatbot Assignment · Badhon (1401) &amp; Nahid (1429) ·{" "}
            <a
              href="https://github.com/Badhon1401/LLM_Powered_ChatBot_System"
              target="_blank"
              rel="noreferrer"
              className="text-blue-500 hover:underline"
            >
              GitHub
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
