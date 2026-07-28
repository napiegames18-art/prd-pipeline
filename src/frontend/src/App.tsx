import { Routes, Route } from "react-router-dom";
import PipelinePage from "./components/PipelinePage";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <Routes>
        <Route path="/" element={<PipelinePage />} />
        <Route path="/session/:sessionId" element={<PipelinePage />} />
      </Routes>
    </div>
  );
}
