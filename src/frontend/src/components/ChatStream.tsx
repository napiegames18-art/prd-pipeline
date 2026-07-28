import { useEffect, useRef } from "react";
import { MessageSquare, Send } from "lucide-react";
import type { Remark } from "@/lib/api";

interface ChatStreamProps {
  problemText: string;
  remarks: Remark[];
  onUserRemarks: (remarks: { text: string; stage: number }[]) => void;
  loading: boolean;
}

export default function ChatStream({ problemText, remarks, onUserRemarks, loading }: ChatStreamProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [remarks]);

  const handleSubmit = () => {
    const text = inputRef.current?.value.trim();
    if (!text) return;
    onUserRemarks([{ text, stage: 2 }]);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        ref={scrollRef}
        className="bg-gray-900/70 border border-gray-800 rounded-xl p-4 max-h-80 overflow-y-auto mb-4"
      >
        <div className="mb-4 p-3 bg-gray-800/60 rounded-lg">
          <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
            <MessageSquare className="w-3 h-3" />
            Problem Statement (uploaded)
          </div>
          <p className="text-sm text-gray-200 whitespace-pre-wrap line-clamp-6">{problemText}</p>
        </div>

        {remarks.map((remark, i) => (
          <div key={remark.id || i} className="mb-3">
            <div className="p-3 bg-brand-900/30 border border-brand-800/30 rounded-lg">
              <div className="flex items-center gap-2 text-xs text-brand-300 mb-1">
                <MessageSquare className="w-3 h-3" />
                AI — {remark.type.replace(/_/g, " ")}
              </div>
              <p className="text-sm text-gray-200">{remark.text}</p>
            </div>
            {remark.user_response && (
              <div className="mt-2 p-3 bg-gray-800/60 rounded-lg ml-4">
                <div className="flex items-center gap-2 text-xs text-gray-400 mb-1">
                  You
                </div>
                <p className="text-sm text-gray-300">{remark.user_response}</p>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-gray-400 text-sm p-3">
            <div className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            AI is thinking...
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <textarea
          ref={inputRef}
          placeholder="Add your remarks, clarifications, or constraints..."
          rows={2}
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:border-brand-500 focus:outline-none resize-none"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="self-end px-4 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-lg transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
