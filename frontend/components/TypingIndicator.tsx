export default function TypingIndicator() {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-xs font-bold text-emerald-700 flex-shrink-0">
        AI
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
        <div className="w-2 h-2 bg-slate-400 rounded-full dot-1" />
        <div className="w-2 h-2 bg-slate-400 rounded-full dot-2" />
        <div className="w-2 h-2 bg-slate-400 rounded-full dot-3" />
      </div>
    </div>
  );
}
