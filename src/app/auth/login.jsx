import { useState } from "react";
import { Eye, EyeOff, LayoutDashboard, ShieldCheck } from "lucide-react";

export default function Login({
  onAdminLogin,
  onSuperAdminLogin,
  onForgotPassword,
  onHome,
}) {
  const [userId, setUserId]     = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!userId.trim())   { setError("Please enter your User ID.");  return; }
    if (!password.trim()) { setError("Please enter your password."); return; }
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      
      const normalizedUser = userId.trim().toLowerCase();
      
      if (normalizedUser === "superadmin@gmail.com" && password === "Aim@2026") {
        onSuperAdminLogin?.();
      } else if (normalizedUser === "admin@gmail.com" && password === "Aima@2026") {
        onAdminLogin?.();
      } else {
        throw new Error("Invalid User ID or password.");
      }
    } catch (err) {
      setError(err?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onFocusInput = (e) => {
    e.target.style.borderColor = "var(--auth-input-focus)";
    e.target.style.boxShadow   = "0 0 0 3px rgba(168,202,236,0.22)";
  };
  const onBlurInput = (e) => {
    e.target.style.borderColor = "var(--auth-input-border)";
    e.target.style.boxShadow   = "none";
  };

  const onBtnEnter = (e) => { if (!loading) e.currentTarget.style.background = "var(--auth-btn-hover)"; };
  const onBtnLeave = (e) => { e.currentTarget.style.background = "var(--auth-btn-bg)"; };

  const inputStyle = {
    width:        "100%",
    padding:      "9px 13px",
    borderRadius: "9px",
    border:       "1.5px solid var(--auth-input-border)",
    fontSize:     "13px",
    outline:      "none",
    background:   "var(--auth-input-bg)",
    color:        "var(--auth-text-primary)",
    transition:   "border-color 0.15s, box-shadow 0.15s",
    boxSizing:    "border-box",
  };

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        ::placeholder { color: #A0AEC0; font-size: 13px; }
      `}</style>

      <div style={{
        minHeight:      "100vh",
        width:          "100%",
        display:        "flex",
        flexDirection:  "column",
        alignItems:     "center",
        justifyContent: "center",
        padding:        "16px",
        background:     "var(--auth-bg)",
      }}>

        {/* ── Brand block ──────────────────────────────────────────────── */}
        <div style={{
          display:       "flex",
          flexDirection: "column",
          alignItems:    "center",
          gap:           "8px",
          marginBottom:  "16px",
          textAlign:     "center",
        }}>
          <button
            type="button"
            onClick={onHome}
            aria-label="Go to home"
            style={{
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              width:          "48px",
              height:         "48px",
              borderRadius:   "50%",
              background:     "var(--auth-accent)",
              border:         "none",
              cursor:         "pointer",
              boxShadow:      "0 4px 12px rgba(26,95,168,0.30)",
              transition:     "transform 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
          >
            <LayoutDashboard style={{ width: "22px", height: "22px", color: "#FFF" }} />
          </button>

          <h1 style={{
            margin:        0,
            fontSize:      "20px",
            fontWeight:    800,
            letterSpacing: "-0.4px",
            color:         "var(--auth-text-primary)",
          }}>
            Placement Portal
          </h1>
          <p style={{
            margin:     0,
            fontSize:   "12.5px",
            fontWeight: 500,
            color:      "var(--auth-text-secondary)",
          }}>
            Enter your credentials to access the dashboard
          </p>
        </div>

        {/* ── Login Card ───────────────────────────────────────────────── */}
        <div style={{
          width:        "100%",
          maxWidth:     "420px",
          borderRadius: "16px",
          overflow:     "hidden",
          background:   "var(--auth-card-bg)",
          /* Attractive top accent bar + layered shadow */
          boxShadow:    "0 1px 0 0 rgba(26,95,168,0.08), 0 4px 24px rgba(26,95,168,0.09), 0 1px 4px rgba(0,0,0,0.06)",
          border:       "1px solid rgba(216,230,244,0.7)",
          /* Top accent line */
          borderTop:    "3px solid var(--auth-accent)",
        }}>

          {/* ── Card header ──────────────────────────────────────────── */}
          <div style={{
            background:   "var(--auth-bg-secondary)",
            padding:      "16px 28px 14px",
            borderBottom: "1px solid rgba(216,230,244,0.5)",
            textAlign:    "center",
          }}>
            <h2 style={{
              margin:        0,
              fontSize:      "17px",
              fontWeight:    800,
              letterSpacing: "-0.3px",
              color:         "var(--auth-text-primary)",
            }}>
              Sign in
            </h2>
            <p style={{
              margin:     "3px 0 0",
              fontSize:   "11.5px",
              fontWeight: 500,
              color:      "var(--auth-text-secondary)",
            }}>
              Use your User ID / Roll Number to login
            </p>
          </div>

          {/* ── Form body ────────────────────────────────────────────── */}
          <form
            onSubmit={handleSubmit}
            style={{
              padding:       "18px 28px 20px",
              display:       "flex",
              flexDirection: "column",
              gap:           "12px",
            }}
          >
            {/* User ID */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <label htmlFor="userId" style={{
                fontSize: "11.5px", fontWeight: 600,
                color: "var(--auth-text-primary)",
              }}>
                User ID
              </label>
              <input
                id="userId"
                type="text"
                autoComplete="username"
                value={userId}
                onChange={(e) => { setUserId(e.target.value); setError(""); }}
                placeholder="admin@example.com"
                style={inputStyle}
                onFocus={onFocusInput}
                onBlur={onBlurInput}
              />
            </div>

            {/* Password */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <label htmlFor="password" style={{
                  fontSize: "11.5px", fontWeight: 600,
                  color: "var(--auth-text-primary)",
                }}>
                  Password
                </label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  style={{
                    background: "none", border: "none", padding: 0,
                    fontSize: "11.5px", fontWeight: 600,
                    color: "var(--auth-text-link)", cursor: "pointer",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.textDecoration = "underline"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.textDecoration = "none"; }}
                >
                  Forgot password?
                </button>
              </div>

              <div style={{ position: "relative" }}>
                <input
                  id="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="••••••••••"
                  style={{ ...inputStyle, paddingRight: "40px" }}
                  onFocus={onFocusInput}
                  onBlur={onBlurInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  style={{
                    position:   "absolute",
                    right:      "11px",
                    top:        "50%",
                    transform:  "translateY(-50%)",
                    background: "none",
                    border:     "none",
                    cursor:     "pointer",
                    padding:    0,
                    display:    "flex",
                    alignItems: "center",
                    color:      "var(--auth-text-secondary)",
                  }}
                >
                  {showPass
                    ? <EyeOff style={{ width: "15px", height: "15px" }} />
                    : <Eye    style={{ width: "15px", height: "15px" }} />
                  }
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                background:   "#FEF2F2",
                border:       "1px solid #FEE2E2",
                borderRadius: "8px",
                padding:      "8px 12px",
                fontSize:     "12px",
                fontWeight:   500,
                color:        "#DC2626",
              }}>
                {error}
              </div>
            )}

            {/* Sign In button */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              style={{
                width:          "100%",
                padding:        "11px",
                borderRadius:   "9px",
                border:         "none",
                fontSize:       "13.5px",
                fontWeight:     700,
                cursor:         loading ? "not-allowed" : "pointer",
                opacity:        loading ? 0.65 : 1,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                gap:            "8px",
                background:     "var(--auth-btn-bg)",
                color:          "var(--auth-btn-text)",
                boxShadow:      "0 1px 6px rgba(26,95,168,0.13)",
                transition:     "background 0.15s, box-shadow 0.15s",
                letterSpacing:  "0.01em",
              }}
              onMouseEnter={onBtnEnter}
              onMouseLeave={onBtnLeave}
            >
              {loading ? (
                <>
                  <svg
                    style={{ width: "15px", height: "15px", animation: "spin 0.8s linear infinite" }}
                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true"
                  >
                    <circle opacity="0.25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path opacity="0.75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Signing in…
                </>
              ) : "Sign In"}
            </button>
          </form>

          {/* ── Card footer ──────────────────────────────────────────── */}
          <div style={{
            background:    "var(--auth-bg-secondary)",
            borderTop:     "1px solid rgba(216,230,244,0.5)",
            padding:       "11px 28px",
            textAlign:     "center",
            display:       "flex",
            flexDirection: "column",
            alignItems:    "center",
            gap:           "1px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <ShieldCheck style={{ width: "12px", height: "12px", color: "var(--auth-text-secondary)" }} />
              <p style={{ margin: 0, fontSize: "11px", fontWeight: 500, color: "var(--auth-text-secondary)" }}>
                Protected by enterprise-grade security.
              </p>
            </div>
            <p style={{ margin: 0, fontSize: "11px", color: "var(--auth-text-secondary)" }}>
              Access is restricted to authorized personnel only.
            </p>
          </div>
        </div>

        {/* Copyright */}
        <p style={{ marginTop: "14px", fontSize: "11px", color: "var(--auth-text-secondary)" }}>
          © {new Date().getFullYear()} Placement Portal · All rights reserved.
        </p>
      </div>
    </>
  );
}
