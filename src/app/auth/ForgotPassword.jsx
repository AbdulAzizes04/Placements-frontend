import { useState } from "react";
import {
  ArrowLeft, CheckCircle2, Eye, EyeOff,
  KeyRound, Lock, Mail, Phone, Send,
} from "lucide-react";

/* ── Verification methods ─────────────────────────────────────────────────── */
const VERIFY_METHODS = [
  { id: "email", label: "Email",  icon: Mail,  placeholder: "you@example.com", inputType: "email" },
  { id: "phone", label: "Mobile", icon: Phone, placeholder: "+91 XXXXX XXXXX",  inputType: "tel"   },
];
const STEPS = ["Verify", "OTP", "Reset"];

/* ── Shared style helpers ─────────────────────────────────────────────────── */
const inputBaseStyle = {
  width:        "100%",
  padding:      "10px 14px",
  borderRadius: "10px",
  border:       "1.5px solid var(--auth-input-border)",
  fontSize:     "14px",
  outline:      "none",
  background:   "var(--auth-input-bg)",
  color:        "var(--auth-text-primary)",
  transition:   "border-color 0.15s, box-shadow 0.15s",
  boxSizing:    "border-box",
};
const onFocusInput = (e) => {
  e.target.style.borderColor = "var(--auth-input-focus)";
  e.target.style.boxShadow   = "0 0 0 3px rgba(168,202,236,0.25)";
};
const onBlurInput = (e) => {
  e.target.style.borderColor = "var(--auth-input-border)";
  e.target.style.boxShadow   = "none";
};

/* ── Step progress indicator ─────────────────────────────────────────────── */
const StepDots = ({ current }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "20px" }}>
    {STEPS.map((label, i) => (
      <div key={label} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
          <div
            style={{
              display:         "flex",
              alignItems:      "center",
              justifyContent:  "center",
              width:           "28px",
              height:          "28px",
              borderRadius:    "50%",
              fontSize:        "11px",
              fontWeight:      700,
              background:      i < current  ? "var(--auth-accent)"
                             : i === current ? "var(--auth-accent-light)"
                             : "#F0F4F8",
              color:           i < current  ? "#FFFFFF"
                             : i === current ? "var(--auth-accent)"
                             : "var(--auth-text-secondary)",
              outline:         i === current ? "2px solid var(--auth-accent)" : "none",
              outlineOffset:   "1px",
              transition:      "all 0.2s",
            }}
          >
            {i < current ? <CheckCircle2 style={{ width: "14px", height: "14px" }} /> : i + 1}
          </div>
          <span
            style={{
              fontSize:   "10px",
              fontWeight: 600,
              color:      i === current ? "var(--auth-accent)"
                        : i <  current  ? "var(--auth-text-primary)"
                        : "var(--auth-text-secondary)",
            }}
          >
            {label}
          </span>
        </div>
        {i < STEPS.length - 1 && (
          <div
            style={{
              width:          "40px",
              height:         "1px",
              marginBottom:   "16px",
              borderRadius:   "2px",
              background:     i < current ? "var(--auth-accent)" : "var(--auth-input-border)",
            }}
          />
        )}
      </div>
    ))}
  </div>
);

/* ── Main Component ───────────────────────────────────────────────────────── */
export default function ForgotPassword({ onBackToLogin }) {
  const [method,      setMethod]      = useState("email");
  const [contact,     setContact]     = useState("");
  const [otp,         setOtp]         = useState(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew,     setShowNew]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [step,        setStep]        = useState(0);
  const [error,       setError]       = useState("");
  const [loading,     setLoading]     = useState(false);

  const activeMethod = VERIFY_METHODS.find((m) => m.id === method);

  /* ── Handlers ─────────────────────────────────────────────────────────── */
  const handleMethodChange = (id) => { setMethod(id); setContact(""); setError(""); };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    const id = contact.trim();
    if (!id) { setError(`Please enter your ${activeMethod.label}.`); return; }
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 800));
      setStep(1);
    } catch (err) {
      setError(err?.message || "Unable to send OTP. Please try again.");
    } finally { setLoading(false); }
  };

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...otp]; next[index] = value; setOtp(next);
    if (value && index < 5) document.getElementById(`otp-${index + 1}`)?.focus();
  };
  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0)
      document.getElementById(`otp-${index - 1}`)?.focus();
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault(); setError("");
    if (otp.join("").length < 6) { setError("Please enter the full 6-digit OTP."); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep(2); }, 700);
  };

  const handleResendOtp = async () => {
    setError(""); setOtp(["", "", "", "", "", ""]);
    const id = contact.trim();
    if (!id) { setError("Session expired. Please go back."); setStep(0); return; }
    setLoading(true);
    try { await new Promise((r) => setTimeout(r, 600)); }
    catch (err) { setError(err?.message || "Unable to resend OTP."); }
    finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault(); setError("");
    if (!newPassword || !confirmPass)  { setError("Please fill in both password fields."); return; }
    if (newPassword.length < 8)        { setError("Password must be at least 8 characters."); return; }
    if (newPassword !== confirmPass)    { setError("Passwords do not match."); return; }
    setLoading(true);
    try { await new Promise((r) => setTimeout(r, 800)); setStep(3); }
    catch (err) { setError(err?.message || "Unable to reset password."); }
    finally { setLoading(false); }
  };

  /* ── Shared button style + hover ─────────────────────────────────────── */
  const primaryBtn = {
    width:          "100%",
    padding:        "12px",
    borderRadius:   "10px",
    border:         "none",
    fontSize:       "14px",
    fontWeight:     700,
    cursor:         loading ? "not-allowed" : "pointer",
    opacity:        loading ? 0.65 : 1,
    display:        "flex",
    alignItems:     "center",
    justifyContent: "center",
    gap:            "8px",
    background:     "var(--auth-btn-bg)",
    color:          "var(--auth-btn-text)",
    boxShadow:      "0 2px 8px rgba(26,95,168,0.12)",
    transition:     "background 0.15s",
  };
  const onBtnEnter = (e) => { if (!loading) e.currentTarget.style.background = "var(--auth-btn-hover)"; };
  const onBtnLeave = (e) => { e.currentTarget.style.background = "var(--auth-btn-bg)"; };

  /* ── Error banner ─────────────────────────────────────────────────────── */
  const ErrorBox = () => error ? (
    <div style={{
      background: "#FEF2F2", border: "1px solid #FEE2E2",
      borderRadius: "10px", padding: "10px 14px",
      fontSize: "12px", fontWeight: 500, color: "#DC2626",
    }}>
      {error}
    </div>
  ) : null;

  return (
    <div style={{
      minHeight: "100vh", width: "100%",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "24px 16px", background: "var(--auth-bg)",
    }}>
      {/* ── Brand block ──────────────────────────────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", marginBottom: "24px", textAlign: "center" }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          width: "56px", height: "56px", borderRadius: "50%",
          background: "var(--auth-accent)", boxShadow: "0 4px 14px rgba(26,95,168,0.35)",
        }}>
          <KeyRound style={{ width: "26px", height: "26px", color: "#FFFFFF" }} />
        </div>
        <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 800, letterSpacing: "-0.4px", color: "var(--auth-text-primary)" }}>
          Account Recovery
        </h1>
        <p style={{ margin: 0, fontSize: "13px", fontWeight: 500, color: "var(--auth-text-secondary)" }}>
          Reset your Placement Portal password
        </p>
      </div>

      {/* ── Card ─────────────────────────────────────────────────────────── */}
      <div style={{
        width: "100%", maxWidth: "440px",
        borderRadius: "18px", overflow: "hidden",
        background: "var(--auth-card-bg)",
        boxShadow: "0 8px 32px rgba(26,95,168,0.10), 0 1.5px 6px rgba(0,0,0,0.07)",
      }}>
        {/* Card header */}
        <div style={{
          background: "var(--auth-bg-secondary)",
          padding: "22px 32px 16px",
          borderBottom: "1px solid var(--auth-input-border)",
          textAlign: "center",
        }}>
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, letterSpacing: "-0.3px", color: "var(--auth-text-primary)" }}>
            Reset Password
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "12px", fontWeight: 500, color: "var(--auth-text-secondary)" }}>
            Recover access to your account
          </p>
        </div>

        {/* Card body */}
        <div style={{ padding: "24px 32px" }}>
          {step < 3 && <StepDots current={step} />}

          {/* ── Step 0: Choose method + enter contact ─────────────────── */}
          {step === 0 && (
            <form onSubmit={handleSendOtp} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Method tabs */}
              <div>
                <p style={{ margin: "0 0 8px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--auth-text-secondary)" }}>
                  Reset via
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  {VERIFY_METHODS.map(({ id, label, icon: Icon }) => {
                    const active = method === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleMethodChange(id)}
                        style={{
                          display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                          padding: "10px", borderRadius: "10px", fontSize: "12px", fontWeight: 600,
                          cursor: "pointer", transition: "all 0.15s",
                          background:  active ? "var(--auth-accent-light)" : "var(--auth-input-bg)",
                          border:      `1.5px solid ${active ? "var(--auth-accent)" : "var(--auth-input-border)"}`,
                          color:       active ? "var(--auth-accent)" : "var(--auth-text-secondary)",
                        }}
                      >
                        <Icon style={{ width: "15px", height: "15px" }} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contact input */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label htmlFor="contact" style={{ fontSize: "12px", fontWeight: 600, color: "var(--auth-text-primary)" }}>
                  {activeMethod.label} Address
                </label>
                <div style={{ position: "relative" }}>
                  <activeMethod.icon style={{
                    position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)",
                    width: "15px", height: "15px", color: "var(--auth-text-secondary)", pointerEvents: "none",
                  }} />
                  <input
                    id="contact"
                    type={activeMethod.inputType}
                    value={contact}
                    onChange={(e) => { setContact(e.target.value); setError(""); }}
                    placeholder={activeMethod.placeholder}
                    style={{ ...inputBaseStyle, paddingLeft: "38px" }}
                    onFocus={onFocusInput}
                    onBlur={onBlurInput}
                  />
                </div>
              </div>

              <ErrorBox />

              <button type="submit" disabled={loading} style={primaryBtn} onMouseEnter={onBtnEnter} onMouseLeave={onBtnLeave}>
                <Send style={{ width: "15px", height: "15px" }} />
                {loading ? "Sending OTP…" : "Send OTP"}
              </button>
            </form>
          )}

          {/* ── Step 1: OTP entry ─────────────────────────────────────── */}
          {step === 1 && (
            <form onSubmit={handleVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: "13px", color: "var(--auth-text-secondary)" }}>
                  OTP sent to your {activeMethod.label.toLowerCase()}
                </p>
                <p style={{ margin: "2px 0 0", fontSize: "12px", fontWeight: 700, color: "var(--auth-accent)" }}>
                  {contact}
                </p>
              </div>

              {/* OTP digit boxes */}
              <div>
                <p style={{ textAlign: "center", marginBottom: "12px", fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--auth-text-secondary)" }}>
                  Enter 6-digit OTP
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "8px" }}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, i)}
                      onKeyDown={(e) => handleOtpKeyDown(e, i)}
                      style={{
                        width: "42px", height: "46px",
                        textAlign: "center", fontSize: "18px", fontWeight: 700,
                        borderRadius: "10px", border: "1.5px solid var(--auth-input-border)",
                        background: "var(--auth-input-bg)", color: "var(--auth-text-primary)",
                        outline: "none", caretColor: "transparent", transition: "border-color 0.15s, box-shadow 0.15s",
                      }}
                      onFocus={onFocusInput}
                      onBlur={onBlurInput}
                    />
                  ))}
                </div>
              </div>

              <p style={{ textAlign: "center", fontSize: "12px", color: "var(--auth-text-secondary)", margin: 0 }}>
                Didn't receive?{" "}
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loading}
                  style={{
                    background: "none", border: "none", padding: 0, fontSize: "12px", fontWeight: 600,
                    color: "var(--auth-text-link)", cursor: "pointer",
                  }}
                >
                  Resend OTP
                </button>
              </p>

              <ErrorBox />

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => { setStep(0); setOtp(["","","","","",""]); setError(""); }}
                  style={{
                    flex: 1, padding: "12px", borderRadius: "10px",
                    border: "1.5px solid var(--auth-input-border)",
                    background: "var(--auth-input-bg)", color: "var(--auth-text-secondary)",
                    fontSize: "14px", fontWeight: 600, cursor: "pointer", transition: "opacity 0.15s",
                  }}
                >
                  Back
                </button>
                <button type="submit" disabled={loading} style={{ ...primaryBtn, flex: 1, width: "auto" }} onMouseEnter={onBtnEnter} onMouseLeave={onBtnLeave}>
                  {loading ? "Verifying…" : "Verify OTP"}
                </button>
              </div>
            </form>
          )}

          {/* ── Step 2: Reset password ─────────────────────────────────── */}
          {step === 2 && (
            <form onSubmit={handleReset} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <p style={{ textAlign: "center", fontSize: "13px", color: "var(--auth-text-secondary)", margin: 0 }}>
                Create a strong new password for your account.
              </p>

              {/* New password */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label htmlFor="new-password" style={{ fontSize: "12px", fontWeight: 600, color: "var(--auth-text-primary)" }}>
                  New Password
                </label>
                <div style={{ position: "relative" }}>
                  <Lock style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "var(--auth-text-secondary)", pointerEvents: "none" }} />
                  <input
                    id="new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    placeholder="Min. 8 characters"
                    style={{ ...inputBaseStyle, paddingLeft: "38px", paddingRight: "44px" }}
                    onFocus={onFocusInput}
                    onBlur={onBlurInput}
                  />
                  <button type="button" onClick={() => setShowNew((v) => !v)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--auth-text-secondary)", display: "flex" }}>
                    {showNew ? <EyeOff style={{ width: "16px", height: "16px" }} /> : <Eye style={{ width: "16px", height: "16px" }} />}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <label htmlFor="confirm-password" style={{ fontSize: "12px", fontWeight: 600, color: "var(--auth-text-primary)" }}>
                  Confirm Password
                </label>
                <div style={{ position: "relative" }}>
                  <Lock style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "var(--auth-text-secondary)", pointerEvents: "none" }} />
                  <input
                    id="confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPass}
                    onChange={(e) => { setConfirmPass(e.target.value); setError(""); }}
                    placeholder="Re-enter password"
                    style={{ ...inputBaseStyle, paddingLeft: "38px", paddingRight: "44px" }}
                    onFocus={onFocusInput}
                    onBlur={onBlurInput}
                  />
                  <button type="button" onClick={() => setShowConfirm((v) => !v)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--auth-text-secondary)", display: "flex" }}>
                    {showConfirm ? <EyeOff style={{ width: "16px", height: "16px" }} /> : <Eye style={{ width: "16px", height: "16px" }} />}
                  </button>
                </div>
              </div>

              <ErrorBox />

              <button type="submit" disabled={loading} style={primaryBtn} onMouseEnter={onBtnEnter} onMouseLeave={onBtnLeave}>
                {loading ? "Resetting…" : "Reset Password"}
              </button>
            </form>
          )}

          {/* ── Step 3: Success ───────────────────────────────────────── */}
          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "8px 0", textAlign: "center" }}>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: "64px", height: "64px", borderRadius: "50%",
                background: "var(--auth-accent-light)",
                outline: "2px solid var(--auth-accent)", outlineOffset: "2px",
              }}>
                <CheckCircle2 style={{ width: "32px", height: "32px", color: "var(--auth-accent)" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "var(--auth-text-primary)" }}>
                  Password Reset Successful!
                </h3>
                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "var(--auth-text-secondary)" }}>
                  Your password has been updated. You can now sign in with your new credentials.
                </p>
              </div>
              <button type="button" onClick={onBackToLogin} style={{ ...primaryBtn, marginTop: "4px" }} onMouseEnter={onBtnEnter} onMouseLeave={onBtnLeave}>
                Go to Login
              </button>
            </div>
          )}
        </div>

        {/* Card footer — back to login link */}
        {step < 2 && (
          <div style={{
            background: "var(--auth-bg-secondary)",
            borderTop: "1px solid var(--auth-input-border)",
            padding: "14px 32px",
            display: "flex", justifyContent: "center",
          }}>
            <button
              type="button"
              onClick={onBackToLogin}
              style={{
                background: "none", border: "none", padding: 0, cursor: "pointer",
                display: "flex", alignItems: "center", gap: "5px",
                fontSize: "12px", fontWeight: 600, color: "var(--auth-text-secondary)", transition: "color 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--auth-accent)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--auth-text-secondary)"; }}
            >
              <ArrowLeft style={{ width: "13px", height: "13px" }} />
              Back to Login
            </button>
          </div>
        )}
      </div>

      {/* Bottom micro-copy */}
      <p style={{ marginTop: "20px", fontSize: "11px", color: "var(--auth-text-secondary)" }}>
        © {new Date().getFullYear()} Placement Portal · All rights reserved.
      </p>

      {/* Spinner keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
