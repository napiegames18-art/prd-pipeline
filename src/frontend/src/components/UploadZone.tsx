"use client";

import { useCallback, useState } from "react";
import { Upload, FileText, Presentation, AlertCircle } from "lucide-react";

interface UploadZoneProps {
  onFileDrop: (file: File) => void;
  loading: boolean;
}

const ACCEPTED_TYPES = [".pdf", ".docx", ".pptx", ".ppt", ".txt", ".md"];
const MAX_SIZE_MB = 10;

export default function UploadZone({ onFileDrop, loading }: UploadZoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = useCallback((file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_TYPES.includes(ext)) {
      setError(`Unsupported file type: ${ext}. Accepted: ${ACCEPTED_TYPES.join(", ")}`);
      return false;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large. Max: ${MAX_SIZE_MB}MB`);
      return false;
    }
    setError(null);
    return true;
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file && validate(file)) onFileDrop(file);
    },
    [onFileDrop, validate]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && validate(file)) onFileDrop(file);
    },
    [onFileDrop, validate]
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
          dragActive
            ? "border-brand-400 bg-brand-500/10"
            : "border-gray-700 hover:border-gray-500 bg-gray-900/50"
        } ${loading ? "opacity-50 pointer-events-none" : ""}`}
      >
        <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-semibold mb-2">
          Upload Problem Statement
        </h3>
        <p className="text-gray-400 text-sm mb-4">
          Drag & drop or click to browse
        </p>
        <div className="flex items-center justify-center gap-3 text-xs text-gray-500 mb-5">
          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> PDF</span>
          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> DOCX</span>
          <span className="flex items-center gap-1"><Presentation className="w-3.5 h-3.5" /> PPTX</span>
          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> TXT</span>
          <span className="flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> MD</span>
        </div>
        <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 rounded-lg cursor-pointer transition-colors text-sm font-medium">
          <FileText className="w-4 h-4" />
          Choose File
          <input
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleChange}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-400 text-sm bg-red-500/10 px-4 py-2 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
}
