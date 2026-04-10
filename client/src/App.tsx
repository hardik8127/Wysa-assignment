import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Conversation from "./pages/Conversation";
import History from "./pages/History";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/conversation/:moduleId" element={<Conversation />} />
        <Route path="/history" element={<History />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
