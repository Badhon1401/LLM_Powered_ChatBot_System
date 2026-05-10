"use client";

interface Message {
  id?: number;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

interface Props {
  message: Message;
  userInitials: string;
}

function renderContent(text: string): React.ReactNode {
  // Split by code blocks first
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```")) {
      const lines = part.slice(3, -3).split("\n");
      const lang = lines[0]?.trim() || "";
      const code = lines.slice(lang ? 1 : 0).join("\n");
      return (
        <pre key={i}>
          {lang && <div style={{ color: "#64748b", fontSize: 11, marginBottom: 6, fontFamily: "monospace" }}>{lang}</div>}
          <code>{code}</code>
        </pre>
      );
    }
    // Inline formatting: bold, inline code
    return (
      <span key={i}>
        {part.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((seg, j) => {
          if (seg.startsWith("`") && seg.endsWith("`")) {
            return <code key={j}>{seg.slice(1, -1)}</code>;
          }
          if (seg.startsWith("**") && seg.endsWith("**")) {
            return <strong key={j}>{seg.slice(2, -2)}</strong>;
          }
          return <span key={j}>{seg}</span>;
        })}
      </span>
    );
  });
}

export default function MessageBubble({ message, userInitials }: Props) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 items-start msg-appear ${isUser ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
          isUser
            ? "bg-blue-100 text-blue-700"
            : "bg-emerald-100 text-emerald-700"
        }`}
      >
        {isUser ? userInitials : "AI"}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? "bg-blue-700 text-white rounded-tr-sm"
            : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
        }`}
        style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
      >
        {renderContent(message.content)}
        {message.createdAt && (
          <div
            className={`text-xs mt-1.5 ${isUser ? "text-blue-200" : "text-slate-400"}`}
          >
            {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        )}
      </div>
    </div>
  );
}
