import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login          from "./app/auth/login";
import ForgotPassword from "./app/auth/ForgotPassword";
import SuperAdminRoutes from "./app/features/superadmin/routes";
import AdminRoutes      from "./app/features/admin/routes";

/* ── Auth pages wrapper (with navigation) ────────────────────────────────── */
function LoginPage() {
  const navigate = useNavigate();
  return (
    <Login
      onAdminLogin={()      => navigate("/admin/dashboard")}
      onSuperAdminLogin={() => navigate("/superadmin/dashboard")}
      onForgotPassword={()  => navigate("/forgot-password")}
      onHome={()            => navigate("/")}
    />
  );
}

function ForgotPage() {
  const navigate = useNavigate();
  return <ForgotPassword onBackToLogin={() => navigate("/login")} />;
}

/* ── Root App with BrowserRouter ─────────────────────────────────────────── */
export default function App() {
  const handleLogout = () => {
    // Clear any session tokens here, then redirect to login
    window.location.href = "/login";
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route path="/"                element={<Navigate to="/login" replace />} />
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPage />} />

        {/* SuperAdmin dashboard (all nested routes live inside SuperAdminRoutes) */}
        <Route path="/superadmin/*"    element={<SuperAdminRoutes onLogout={handleLogout} />} />

        {/* Admin dashboard (all nested routes live inside AdminRoutes) */}
        <Route path="/admin/*"         element={<AdminRoutes onLogout={handleLogout} />} />

        {/* Fallback: redirect unknown paths to login */}
        <Route path="*"               element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
