import { Maximize2, Minimize2 } from "lucide-react";

interface PreviewPaneProps {
  htmlContent: string;
  expanded: boolean;
  onToggle: () => void;
}

export default function PreviewPane({ htmlContent, expanded, onToggle }: PreviewPaneProps) {
  if (!htmlContent) return null;

  return (
    <div className={`bg-white rounded-xl overflow-hidden transition-all duration-300 ${expanded ? "fixed inset-4 z-50" : "max-h-96"}`}>
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 border-b">
        <span className="text-sm font-medium text-gray-600">PRD Preview</span>
        <button onClick={onToggle} className="text-gray-500 hover:text-gray-700">
          {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>
      <div
        className="p-6 overflow-auto text-gray-900 text-sm leading-relaxed"
        style={{ height: expanded ? "calc(100vh - 80px)" : "320px" }}
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </div>
  );
}
