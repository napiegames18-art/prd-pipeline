"use client";

import { useEffect, useState, useCallback } from "react";
import { usePipelineStore, type PipelineStage } from "@/store/sessionStore";
import UploadZone from "./UploadZone";
import ChatStream from "./ChatStream";
import OptionCard from "./OptionCard";
import PreviewPane from "./PreviewPane";
import ExportButton from "./ExportButton";
import { Loader2, FileText, MessageSquare, Layers, Puzzle, HelpCircle, FileDown, ChevronRight } from "lucide-react";

const QA_CATEGORIES = [
  { category: "user_roles", question: "Who are the users of this application?", options: ["Admin only", "Admin + Editor", "Admin + Editor + Viewer", "Custom"] },
  { category: "data_sources", question: "Where does input data come from?", options: ["User input", "External API", "Database", "File upload"] },
  { category: "security", question: "What authentication method should be used?", options: ["JWT token", "OAuth2", "Session cookie", "API key"] },
  { category: "performance", question: "What is the target response time?", options: ["< 100ms", "100ms - 1s", "1-5s", "Batch acceptable"] },
  { category: "output_format", question: "What is the primary output format?", options: ["PDF", "Web page", "JSON API", "Mobile screen"] },
  { category: "integrations", question: "Any external integrations needed?", options: ["None", "Slack webhook", "Email service", "External analytics"] },
];

const STAGES: { id: PipelineStage; label: string; icon: typeof FileText }[] = [
  { id: 0, label: "Upload", icon: FileText },
  { id: 1, label: "Remarks", icon: MessageSquare },
  { id: 2, label: "Stack", icon: Layers },
  { id: 3, label: "Solutions", icon: Puzzle },
  { id: 4, label: "Q&A", icon: HelpCircle },
  { id: 5, label: "Export", icon: FileDown },
];

export default function PipelinePage() {
  const store = usePipelineStore();
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [qaSelections, setQaSelections] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!store.sessionId) store.createSession();
  }, []);

  useEffect(() => {
    if (store.stage === 1 && store.remarks.length === 0) store.fetchRemarks();
    if (store.stage === 2 && store.stacks.length === 0) store.fetchStacks();
    if (store.stage === 3 && store.solutions.length === 0) store.fetchSolutions();
    if (store.stage === 4 && store.qaQuestions.length === 0) store.fetchQA();
    if (store.stage === 5 && !store.prdHtml) store.loadPRD();
  }, [store.stage]);

  const handleQASubmit = useCallback(() => {
    const answers = QA_CATEGORIES.map((cat) => ({
      category: cat.category,
      selected_option: qaSelections[cat.category] || cat.options[0],
    }));
    store.submitQAAnswers(answers);
  }, [qaSelections, store.submitQAAnswers]);

  const handleGoToStage = useCallback((target: PipelineStage) => {
    if (target < store.stage) store.goToStage(target);
  }, [store.stage, store.goToStage]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-bold">PRD Generator</h1>
          </div>
          <nav className="flex items-center gap-0.5 text-xs" role="navigation" aria-label="Pipeline stages">
            {STAGES.map((s, idx) => {
              const Icon = s.icon;
              const isComplete = store.stage > s.id;
              const isCurrent = store.stage === s.id;
              const canGoBack = isComplete;
              return (
                <div key={s.id} className="flex items-center">
                  {idx > 0 && (
                    <ChevronRight className={`w-3 h-3 mx-0.5 ${isComplete || isCurrent ? "text-brand-500" : "text-gray-700"}`} />
                  )}
                  <button
                    onClick={() => handleGoToStage(s.id)}
                    disabled={!canGoBack}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all text-xs ${
                      isCurrent
                        ? "bg-brand-600/20 text-brand-400 font-semibold ring-1 ring-brand-500/30"
                        : isComplete
                        ? "text-brand-300 hover:bg-brand-500/10 cursor-pointer"
                        : "text-gray-600 cursor-default"
                    }`}
                    title={canGoBack ? `Go back to ${s.label}` : s.label}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {store.error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-start justify-between">
            <span>{store.error}</span>
            <button onClick={store.clearError} className="text-red-400 hover:text-red-300 ml-4 shrink-0">&times;</button>
          </div>
        )}

        {/* Stage 0: Upload */}
        {store.stage === 0 && (
          <div className="py-20 text-center">
            {store.loading && !store.sessionId ? (
              <div className="flex items-center justify-center gap-3 py-32 text-gray-400">
                <Loader2 className="w-6 h-6 animate-spin" />
                Initializing session...
              </div>
            ) : (
              <>
                <h2 className="text-3xl font-bold mb-3">Auto-Generate Deep PRDs</h2>
                <p className="text-gray-400 mb-10 max-w-lg mx-auto">
                  Upload a problem statement and let AI build a machine-actionable PRD for code builders.
                </p>
                <UploadZone onFileDrop={store.uploadFile} loading={store.loading} />
              </>
            )}
          </div>
        )}

        {/* Stage 1: Remarks */}
        {store.stage === 1 && (
          <div className="py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">AI Remarks</h2>
                <p className="text-gray-400 text-sm">
                  Review AI observations and add your own remarks or constraints.
                </p>
              </div>
              <button
                onClick={() => store.goToStage(0)}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                &larr; Re-upload
              </button>
            </div>
            <ChatStream
              problemText={store.problemText}
              remarks={store.remarks}
              onUserRemarks={store.submitUserRemarks}
              loading={store.loading}
            />
          </div>
        )}

        {/* Stage 2: Stack Selection */}
        {store.stage === 2 && (
          <div className="py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">Select Tech Stack</h2>
                <p className="text-gray-400 text-sm">
                  AI proposes 3 stacks tailored to your problem. Select one to continue.
                </p>
              </div>
              <button
                onClick={() => store.goToStage(1)}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                &larr; Back to Remarks
              </button>
            </div>
            <div className="grid gap-4 max-w-3xl">
              {store.stacks.map((stack, i) => (
                <OptionCard
                  key={stack.id}
                  title={`${stack.name} — ${stack.domain}`}
                  description={stack.rationale}
                  details={{
                    Frontend: stack.frontend,
                    Backend: stack.backend,
                    Database: stack.database,
                    Deploy: stack.deployment,
                  }}
                  selected={stack.selected}
                  index={i}
                  onSelect={() => store.selectStack(stack.id)}
                />
              ))}
              {store.stacks.length === 0 && (
                <div className="flex items-center gap-2 text-gray-400 py-8 justify-center">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating stack proposals...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stage 3: Solution Selection */}
        {store.stage === 3 && (
          <div className="py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">Select Architecture</h2>
                <p className="text-gray-400 text-sm">
                  4 diverse solutions generated. Select the best fit.
                </p>
              </div>
              <button
                onClick={() => store.goToStage(2)}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                &larr; Back to Stacks
              </button>
            </div>
            <div className="grid gap-4 max-w-3xl">
              {store.solutions.map((sol, i) => (
                <OptionCard
                  key={sol.id}
                  title={sol.title}
                  description={sol.data_flow}
                  details={{
                    Modules: sol.modules.join(", "),
                    "Build Time": sol.build_time,
                    Differentiators: sol.differentiators.join(", "),
                  }}
                  selected={sol.selected}
                  index={i}
                  onSelect={() => store.selectSolution(sol.id)}
                />
              ))}
              {store.solutions.length === 0 && (
                <div className="flex items-center gap-2 text-gray-400 py-8 justify-center">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating architecture options...
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stage 4: Deep Q&A */}
        {store.stage === 4 && (
          <div className="py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">Deep Q&A</h2>
                <p className="text-gray-400 text-sm">
                  Answer these questions to finalize the PRD architecture.
                </p>
              </div>
              <button
                onClick={() => store.goToStage(3)}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                &larr; Back to Solutions
              </button>
            </div>
            <div className="grid gap-6 max-w-3xl">
              {QA_CATEGORIES.map((cat) => (
                <div key={cat.category} className="bg-gray-900/70 border border-gray-800 rounded-xl p-5">
                  <h4 className="font-semibold mb-3 text-sm">{cat.question}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.options.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setQaSelections((p) => ({ ...p, [cat.category]: opt }))}
                        className={`px-4 py-2.5 rounded-lg text-sm border transition-all ${
                          (qaSelections[cat.category] || cat.options[0]) === opt
                            ? "border-brand-500 bg-brand-500/10 text-brand-300"
                            : "border-gray-700 text-gray-400 hover:border-gray-500"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <button
                onClick={handleQASubmit}
                disabled={store.loading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl font-semibold transition-colors self-start"
              >
                {store.loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {store.loading ? "Generating PRD..." : "Generate PRD"}
              </button>
            </div>
          </div>
        )}

        {/* Stage 5: PRD Export */}
        {store.stage === 5 && (
          <div className="py-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">Your PRD is Ready</h2>
                <p className="text-gray-400 text-sm">
                  Review the generated PRD and export as PDF for your AI code builder.
                </p>
              </div>
              <button
                onClick={() => store.goToStage(4)}
                className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                &larr; Back to Q&A
              </button>
            </div>
            {store.loading ? (
              <div className="flex items-center gap-2 text-gray-400 py-16 justify-center">
                <Loader2 className="w-5 h-5 animate-spin" />
                Compiling PRD...
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center gap-4">
                  <ExportButton sessionId={store.sessionId!} loading={false} />
                  <button
                    onClick={store.loadPRD}
                    className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    Refresh preview
                  </button>
                </div>
                <PreviewPane
                  htmlContent={store.prdHtml}
                  expanded={previewExpanded}
                  onToggle={() => setPreviewExpanded(!previewExpanded)}
                />
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
