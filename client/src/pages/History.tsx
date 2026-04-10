import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchHistory, HistoryEntry } from "../api";

export default function History() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("wysa_userId") ?? "";

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) { navigate("/"); return; }
    fetchHistory(userId)
      .then(setHistory)
      .catch(() => setError("Failed to load history."))
      .finally(() => setLoading(false));
  }, [userId]);

  function getModuleName(entry: HistoryEntry): string {
    if (typeof entry.moduleId === "object" && entry.moduleId !== null) {
      return entry.moduleId.name;
    }
    return String(entry.moduleId);
  }

  const grouped = history.reduce<Record<string, HistoryEntry[]>>((acc, entry) => {
    const key = getModuleName(entry);
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-indigo-700">Conversation History</h1>
          <p className="text-sm text-gray-400 mt-0.5">User: <span className="font-semibold text-gray-600">{userId}</span></p>
        </div>
        <button
          onClick={() => navigate("/")}
          className="text-sm text-gray-400 hover:text-indigo-600"
        >
          ← Home
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">{error}</div>
      )}

      {loading ? (
        <div className="text-center text-gray-400 py-20">Loading history…</div>
      ) : history.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-400 mb-4">No history yet. Start a conversation to see your answers here.</p>
          <button
            onClick={() => navigate("/")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-lg text-sm"
          >
            Start a Module
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([moduleName, entries]) => (
            <div key={moduleName}>
              <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-wide mb-3">
                {moduleName}
              </h2>
              <div className="space-y-3">
                {entries.map((entry, idx) => (
                  <div
                    key={entry._id}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 px-5 py-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 mb-1">Q{idx + 1}</p>
                        <p className="text-sm font-medium text-gray-800">{entry.questionText}</p>
                        <p className="text-sm text-indigo-600 mt-1.5 flex items-center gap-1">
                          <span className="text-gray-400">→</span>
                          {entry.selectedOptionText}
                        </p>
                      </div>
                      <span className="text-xs text-gray-300 whitespace-nowrap pt-1">
                        {new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
