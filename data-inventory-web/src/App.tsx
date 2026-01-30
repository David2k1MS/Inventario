import { useState } from "react";
import Latest from "./pages/Latest";
import Run from "./pages/Run";

export default function App() {
  const [runId, setRunId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-slate-50">
      {runId ? (
        <Run runId={runId} onBack={() => setRunId(null)} />
      ) : (
        <Latest onOpen={(id) => setRunId(id)} />
      )}
    </div>
  );
}
