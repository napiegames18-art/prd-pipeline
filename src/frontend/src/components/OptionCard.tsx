import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface OptionCardProps {
  title: string;
  description: string;
  details?: Record<string, string>;
  selected: boolean;
  index: number;
  onSelect: () => void;
}

export default function OptionCard({ title, description, details, selected, index, onSelect }: OptionCardProps) {
  const letters = ["A", "B", "C", "D"];

  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full text-left p-5 rounded-xl border-2 transition-all duration-200",
        selected
          ? "border-brand-500 bg-brand-500/10 shadow-lg shadow-brand-500/10"
          : "border-gray-700 bg-gray-900/50 hover:border-gray-500 hover:bg-gray-800/50"
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold shrink-0",
            selected ? "bg-brand-600 text-white" : "bg-gray-700 text-gray-300"
          )}
        >
          {selected ? <Check className="w-4 h-4" /> : letters[index] || index + 1}
        </span>
        <div className="min-w-0">
          <h4 className="font-semibold text-gray-100 mb-1">{title}</h4>
          <p className="text-sm text-gray-400">{description}</p>
          {details && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Object.entries(details).map(([key, val]) => (
                <div key={key} className="text-xs">
                  <span className="text-gray-500">{key}: </span>
                  <span className="text-gray-300">{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
