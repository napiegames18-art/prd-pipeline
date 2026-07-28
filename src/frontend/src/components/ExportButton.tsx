"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";

interface ExportButtonProps {
  sessionId: string;
  loading: boolean;
}

export default function ExportButton({ sessionId, loading }: ExportButtonProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/prd.pdf`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Export failed (${res.status}): ${text}`);
      }

      const contentDisposition = res.headers.get("Content-Disposition");
      let filename = "PRD.pdf";
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";\n]+)"?/);
        if (match) filename = match[1];
      }

      const blob = await res.blob();
      if (blob.size === 0) {
        throw new Error("Received empty file");
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e: any) {
      console.error("Export failed:", e);
      alert(`PDF export failed: ${e.message}`);
    } finally {
      setDownloading(false);
    }
  };

  const busy = loading || downloading;

  return (
    <button
      onClick={handleDownload}
      disabled={busy}
      className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-emerald-600/20"
    >
      {downloading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Download className="w-5 h-5" />
      )}
      {downloading ? "Downloading..." : "Export PDF"}
    </button>
  );
}
