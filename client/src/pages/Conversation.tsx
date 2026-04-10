import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import {
  startModule,
  submitAnswer,
  goBack,
  resolveDeepLink,
  fetchModules,
  QuestionData,
  ModuleData,
} from "../api";

interface Banner {
  type: "checkpoint" | "module_switch" | "redirect" | "error";
  message: string;
}

export default function Conversation() {
  const { moduleId } = useParams<{ moduleId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const userId = localStorage.getItem("wysa_userId") ?? "";

  const [currentModuleId, setCurrentModuleId] = useState(moduleId ?? "");
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [modules, setModules] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [answering, setAnswering] = useState(false);
  const [ended, setEnded] = useState(false);
  const [banners, setBanners] = useState<Banner[]>([]);

  const addBanner = (b: Banner) => setBanners((prev) => [...prev, b]);
  const clearBanners = () => setBanners([]);

  const getModuleName = useCallback(
    (id: string) => modules.find((m) => m._id === id)?.name ?? id,
    [modules]
  );

  useEffect(() => {
    if (!userId) { navigate("/"); return; }
    fetchModules().then(setModules).catch(() => {});
  }, []);

  useEffect(() => {
    if (!userId || !moduleId) return;
    const deepLinkQId = searchParams.get("questionId");
    if (deepLinkQId) {
      handleDeepLink(deepLinkQId);
    } else {
      handleStart(moduleId);
    }
  }, [moduleId]);

  async function handleStart(modId: string) {
    setLoading(true);
    clearBanners();
    try {
      const result = await startModule(userId, modId);
      setQuestion(result.question);
      setCurrentModuleId(modId);
      setEnded(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to start module.";
      addBanner({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeepLink(qId: string) {
    setLoading(true);
    clearBanners();
    try {
      const result = await resolveDeepLink(userId, currentModuleId, qId);
      setQuestion(result.question);
      setEnded(false);
      if (result.redirected) {
        addBanner({
          type: "redirect",
          message: result.redirectReason ?? "Redirected to your current active question.",
        });
      }
    } catch {
      await handleStart(currentModuleId);
    } finally {
      setLoading(false);
    }
  }

  async function handleAnswer(optionIndex: number) {
    if (!question || answering) return;
    setAnswering(true);
    clearBanners();
    try {
      const result = await submitAnswer(userId, currentModuleId, question._id, optionIndex);

      if (result.conversationEnded) {
        setEnded(true);
        setQuestion(null);
        return;
      }

      if (result.checkpointReached) {
        addBanner({ type: "checkpoint", message: "Checkpoint reached — starting fresh context for this module." });
      }

      if (result.moduleSwitched && result.nextModuleId) {
        addBanner({
          type: "module_switch",
          message: `Switched to module: ${getModuleName(result.nextModuleId)}`,
        });
        setCurrentModuleId(result.nextModuleId);
      }

      if (result.nextQuestion) {
        setQuestion(result.nextQuestion);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      addBanner({ type: "error", message: msg });
    } finally {
      setAnswering(false);
    }
  }

  async function handleBack() {
    clearBanners();
    try {
      const result = await goBack(userId, currentModuleId);
      setQuestion(result.question);
      setEnded(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cannot go back.";
      addBanner({ type: "error", message: msg });
    }
  }

  const bannerStyles: Record<Banner["type"], string> = {
    checkpoint: "bg-amber-50 border-amber-300 text-amber-800",
    module_switch: "bg-indigo-50 border-indigo-300 text-indigo-800",
    redirect: "bg-blue-50 border-blue-300 text-blue-800",
    error: "bg-red-50 border-red-300 text-red-700",
  };

  const bannerIcons: Record<Banner["type"], string> = {
    checkpoint: "🔖",
    module_switch: "🔀",
    redirect: "↩️",
    error: "⚠️",
  };

  if (!userId) return null;

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate("/")}
          className="text-sm text-gray-400 hover:text-indigo-600"
        >
          ← All Modules
        </button>
        <button
          onClick={() => navigate("/history")}
          className="text-sm text-indigo-600 hover:underline"
        >
          My History →
        </button>
      </div>

      <div className="mb-4 text-xs text-gray-400 font-mono">
        Module: <span className="text-gray-600 font-semibold">{getModuleName(currentModuleId)}</span>
        {" · "}User: <span className="text-gray-600 font-semibold">{userId}</span>
      </div>

      {banners.map((b, i) => (
        <div
          key={i}
          className={`border rounded-xl px-4 py-3 text-sm mb-3 flex items-start gap-2 ${bannerStyles[b.type]}`}
        >
          <span>{bannerIcons[b.type]}</span>
          <span>{b.message}</span>
        </div>
      ))}

      {loading ? (
        <div className="text-center text-gray-400 py-20">Loading question…</div>
      ) : ended ? (
        <div className="bg-white rounded-2xl shadow p-8 text-center">
          <div className="text-4xl mb-3">✅</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Conversation Complete</h2>
          <p className="text-gray-500 text-sm mb-6">You've reached the end of this flow.</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigate("/")}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-2 rounded-lg text-sm"
            >
              Back to Modules
            </button>
            <button
              onClick={() => navigate("/history")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-lg text-sm"
            >
              View History
            </button>
          </div>
        </div>
      ) : question ? (
        <div className="bg-white rounded-2xl shadow p-6">
          {question.isCheckpoint && (
            <span className="inline-block bg-amber-100 text-amber-700 text-xs font-semibold px-2 py-0.5 rounded-full mb-3">
              🔖 Checkpoint
            </span>
          )}
          <h2 className="text-lg font-semibold text-gray-800 mb-5 leading-snug">
            {question.text}
          </h2>

          <div className="space-y-3">
            {question.options.map((opt) => (
              <button
                key={opt.index}
                onClick={() => handleAnswer(opt.index)}
                disabled={answering}
                className="w-full text-left border border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 rounded-xl px-4 py-3 text-sm text-gray-700 transition disabled:opacity-50 flex items-center justify-between group"
              >
                <span>{opt.text}</span>
                {opt.nextModuleId && (
                  <span className="text-xs text-indigo-400 group-hover:text-indigo-600 ml-2 whitespace-nowrap">
                    → switches module
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-gray-100">
            <button
              onClick={handleBack}
              disabled={answering}
              className="text-sm text-gray-400 hover:text-indigo-600 disabled:opacity-40"
            >
              ← Go back
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-400 py-20">No question loaded.</div>
      )}
    </div>
  );
}
