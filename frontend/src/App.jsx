import { Navigate, Route, Routes } from "react-router-dom";
import { getToken, getUser } from "./api.js";
import Landing from "./pages/Landing.jsx";
import Auth from "./pages/Auth.jsx";
import Workspace from "./pages/Workspace.jsx";
import Admin from "./pages/Admin.jsx";

function Guard({ admin, children }) {
  if (!getToken()) return <Navigate to="/login" replace />;
  if (admin && getUser()?.role !== "ADMIN") return <Navigate to="/app" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route path="/app" element={<Guard><Workspace /></Guard>} />
      <Route path="/admin" element={<Guard admin><Admin /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
