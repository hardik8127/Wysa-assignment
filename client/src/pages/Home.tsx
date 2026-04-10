import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchModules, runSeed, ModuleData } from "../api";

export default function Home() {
  const navigate = useNavigate();
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [userId, setUserId] = useState(() => localStorage.getItem("wysa_userId") ?? "");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadModules();
  }, []);

  async function loadModules() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchModules();
      setModules(data);
    } catch {
      setError("Failed to load modules. Is the backend running on port 3000?");
    } finally {
      setLoading(false);
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await runSeed();
      await loadModules();
    } catch {
      setError("Seed failed.");
    } finally {
      setSeeding(false);
    }
  }

  function handleStart(moduleId: string) {
    const uid = userId.trim();
    if (!uid) {
      setError("Please enter a User ID first.");
      return;
    }
    localStorage.setItem("wysa_userId", uid);
    navigate(`/conversation/${moduleId}`);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-indigo-700 mb-1">Wysa Conversation Flow</h1>
        <p className="text-gray-500 text-sm">Select a module to begin your conversation</p>
      </div>

      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-1">Your User ID</label>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="e.g. user_123"
          className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <p className="text-xs text-gray-400 mt-1">This identifies you across sessions.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading modules…</div>
      ) : modules.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 mb-4">No modules found. Load the seed data to get started.</p>
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-lg disabled:opacity-50"
          >
            {seeding ? "Seeding…" : "Load Seed Data"}
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {modules.map((mod) => (
              <div
                key={mod._id}
                className="bg-white rounded-2xl shadow hover:shadow-md transition p-5 flex items-center justify-between"
              >
                <div>
                  <h2 className="font-semibold text-gray-800 text-base">{mod.name}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">{mod.description}</p>
                </div>
                <button
                  onClick={() => handleStart(mod._id)}
                  className="ml-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg whitespace-nowrap"
                >
                  Start →
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="text-sm text-gray-400 hover:text-indigo-600 underline disabled:opacity-50"
            >
              {seeding ? "Re-seeding…" : "Re-seed data"}
            </button>
            <button
              onClick={() => {
                const uid = userId.trim();
                if (!uid) { setError("Please enter a User ID first."); return; }
                localStorage.setItem("wysa_userId", uid);
                navigate("/history");
              }}
              className="text-sm text-indigo-600 hover:underline font-medium"
            >
              View my history →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
