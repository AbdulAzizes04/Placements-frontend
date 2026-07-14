import { useState } from "react";
import {
  PersonOutlined, EmailOutlined, PhoneOutlined, LocationOnOutlined,
  EditOutlined, SaveOutlined, LockOutlined, VisibilityOutlined, VisibilityOffOutlined,
} from "@mui/icons-material";
import { Snackbar, Alert } from "@mui/material";

const C = {
  accent: "#1A5FA8", accentLight: "#EAF2FB", card: "#FFFFFF",
  textPrimary: "#1A202C", textSecondary: "#718096",
  border: "rgba(216,230,244,0.6)", btnPrimary: "#b8d7ec",
  btnSecondary: "#1A202C", danger: "#E53E3E", sidebar: "#F4F8FC",
};

const MOCK_USER = {
  name: "Super Admin", email: "superadmin@portal.com", phone: "+91 98765 43210",
  location: "Bengaluru, Karnataka, India", role: "Super Administrator",
  joined: "January 2024", lastLogin: "Today, 09:30 AM",
  avatar: "SA", orgsManaged: 24, deptsManaged: 138, ticketsResolved: 87,
};

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
      <div style={{ width: "36px", height: "36px", borderRadius: "9px", background: C.accentLight, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon style={{ width: "17px", height: "17px", color: C.accent }} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</p>
        <p style={{ margin: "2px 0 0", fontSize: "14px", fontWeight: 600, color: C.textPrimary }}>{value}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, padding: "16px 18px", textAlign: "center", boxShadow: "0 1px 4px rgba(26,95,168,0.05)" }}>
      <p style={{ margin: 0, fontSize: "28px", fontWeight: 800, color, letterSpacing: "-0.5px" }}>{value}</p>
      <p style={{ margin: "4px 0 0", fontSize: "12px", color: C.textSecondary, fontWeight: 500 }}>{label}</p>
    </div>
  );
}

function InputField({ label, id, value, onChange, type = "text", icon: Icon }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
      <label htmlFor={id} style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>{label}</label>
      <div style={{ position: "relative" }}>
        {Icon && <Icon style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: C.textSecondary, pointerEvents: "none" }} />}
        <input id={id} type={type} value={value} onChange={onChange}
          style={{
            width: "100%", padding: Icon ? "9px 12px 9px 34px" : "9px 12px",
            borderRadius: "9px", border: "1.5px solid rgba(216,230,244,0.9)",
            background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box", transition: "border-color 0.15s",
          }}
          onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
          onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }}
        />
      </div>
    </div>
  );
}

export default function Profile() {
  const [user, setUser]       = useState(MOCK_USER);
  const [editMode, setEdit]   = useState(false);
  const [editForm, setEditF]  = useState({ name: user.name, email: user.email, phone: user.phone, location: user.location });
  const [pwForm, setPwForm]   = useState({ current: "", newP: "", confirm: "" });
  const [showPw, setShowPw]   = useState({ current: false, newP: false, confirm: false });
  const [snack, setSnack]     = useState({ open: false, msg: "", sev: "success" });

  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const handleSaveProfile = () => {
    if (!editForm.name.trim() || !editForm.email.trim()) { notify("Name and email are required.", "error"); return; }
    setUser((u) => ({ ...u, ...editForm }));
    setEdit(false);
    notify("Profile updated successfully.");
  };

  const handleChangePw = () => {
    if (!pwForm.current) { notify("Enter current password.", "error"); return; }
    if (pwForm.newP.length < 8) { notify("Password must be at least 8 characters.", "error"); return; }
    if (pwForm.newP !== pwForm.confirm) { notify("Passwords do not match.", "error"); return; }
    setPwForm({ current: "", newP: "", confirm: "" });
    notify("Password changed successfully.");
  };

  const setPwField = (k) => (e) => setPwForm((p) => ({ ...p, [k]: e.target.value }));
  const setEF      = (k) => (e) => setEditF((p) => ({ ...p, [k]: e.target.value }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>My Profile</h1>
        <p  style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage your account details and security settings</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "18px", alignItems: "start" }}>

        {/* ── Left column: Avatar + info ───────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* Avatar card */}
          <div style={{ background: C.card, borderRadius: "14px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", overflow: "hidden" }}>
            {/* Gradient banner */}
            <div style={{ height: "80px", background: `linear-gradient(135deg, ${C.accent} 0%, #3B82F6 100%)` }} />
            <div style={{ padding: "0 20px 20px", display: "flex", flexDirection: "column", alignItems: "center", marginTop: "-36px" }}>
              <div style={{
                width: "72px", height: "72px", borderRadius: "50%",
                background: C.accent, display: "flex", alignItems: "center", justifyContent: "center",
                border: "4px solid #fff", boxShadow: "0 4px 14px rgba(26,95,168,0.25)",
              }}>
                <span style={{ color: "#fff", fontSize: "22px", fontWeight: 800 }}>{user.avatar}</span>
              </div>
              <h2 style={{ margin: "10px 0 2px", fontSize: "17px", fontWeight: 800, color: C.textPrimary }}>{user.name}</h2>
              <span style={{ fontSize: "12px", fontWeight: 600, padding: "3px 12px", borderRadius: "20px", background: C.accentLight, color: C.accent }}>{user.role}</span>
              <div style={{ marginTop: "10px", display: "flex", gap: "6px", fontSize: "11.5px", color: C.textSecondary }}>
                <span>Joined {user.joined}</span>·
                <span>Last login: {user.lastLogin}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: "10px" }}>
            <StatCard label="Orgs Managed"     value={user.orgsManaged}     color={C.accent}   />
            <StatCard label="Depts Managed"    value={user.deptsManaged}    color="#38A169"    />
            <StatCard label="Tickets Resolved" value={user.ticketsResolved} color="#D69E2E"    />
          </div>

          {/* Contact info */}
          <div style={{ background: C.card, borderRadius: "14px", border: `1px solid ${C.border}`, padding: "16px 20px", boxShadow: "0 1px 4px rgba(26,95,168,0.06)" }}>
            <p style={{ margin: "0 0 4px", fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>Contact Info</p>
            <InfoRow icon={EmailOutlined}    label="Email"    value={user.email}    />
            <InfoRow icon={PhoneOutlined}    label="Phone"    value={user.phone}    />
            <InfoRow icon={LocationOnOutlined} label="Location" value={user.location} />
          </div>
        </div>

        {/* ── Right column: Edit profile + Change password ─────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

          {/* Edit profile card */}
          <div style={{ background: C.card, borderRadius: "14px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, background: C.sidebar, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <PersonOutlined style={{ width: "17px", color: C.accent }} />
                <span style={{ fontSize: "14px", fontWeight: 700, color: C.textPrimary }}>Personal Information</span>
              </div>
              {!editMode ? (
                <button type="button" onClick={() => setEdit(true)}
                  style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "8px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "12.5px", cursor: "pointer" }}>
                  <EditOutlined style={{ width: "14px" }} /> Edit
                </button>
              ) : (
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" onClick={() => { setEdit(false); setEditF({ name: user.name, email: user.email, phone: user.phone, location: user.location }); }}
                    style={{ padding: "7px 14px", borderRadius: "8px", border: `1px solid ${C.border}`, background: "transparent", fontSize: "12.5px", cursor: "pointer", color: C.textSecondary }}>
                    Cancel
                  </button>
                  <button type="button" onClick={handleSaveProfile}
                    style={{ display: "flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "8px", border: "none", background: C.btnSecondary, color: "#fff", fontWeight: 700, fontSize: "12.5px", cursor: "pointer" }}>
                    <SaveOutlined style={{ width: "14px" }} /> Save
                  </button>
                </div>
              )}
            </div>

            <div style={{ padding: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              <InputField label="Full Name"  id="pname"    value={editForm.name}     onChange={setEF("name")}     icon={PersonOutlined}      />
              <InputField label="Email"      id="pemail"   value={editForm.email}    onChange={setEF("email")}    icon={EmailOutlined}       />
              <InputField label="Phone"      id="pphone"   value={editForm.phone}    onChange={setEF("phone")}    icon={PhoneOutlined}       />
              <InputField label="Location"   id="ploc"     value={editForm.location} onChange={setEF("location")} icon={LocationOnOutlined}  />
              {!editMode && (
                <div style={{ gridColumn: "1/-1", padding: "8px 12px", borderRadius: "8px", background: "#F4F8FC", border: `1px solid ${C.border}`, fontSize: "12px", color: C.textSecondary, textAlign: "center" }}>
                  Click <strong>Edit</strong> to modify your profile information.
                </div>
              )}
            </div>
          </div>

          {/* Change password card */}
          <div style={{ background: C.card, borderRadius: "14px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: `1px solid ${C.border}`, background: C.sidebar, display: "flex", alignItems: "center", gap: "8px" }}>
              <LockOutlined style={{ width: "17px", color: C.accent }} />
              <span style={{ fontSize: "14px", fontWeight: 700, color: C.textPrimary }}>Change Password</span>
            </div>

            <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              {[
                { label: "Current Password", id: "cp-cur",  key: "current" },
                { label: "New Password",     id: "cp-new",  key: "newP"    },
                { label: "Confirm Password", id: "cp-conf", key: "confirm" },
              ].map(({ label, id, key }) => (
                <div key={id} style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                  <label htmlFor={id} style={{ fontSize: "12px", fontWeight: 600, color: C.textPrimary }}>{label}</label>
                  <div style={{ position: "relative" }}>
                    <LockOutlined style={{ position: "absolute", left: "11px", top: "50%", transform: "translateY(-50%)", width: "14px", color: C.textSecondary, pointerEvents: "none" }} />
                    <input id={id} type={showPw[key] ? "text" : "password"} value={pwForm[key]} onChange={setPwField(key)} placeholder={label}
                      style={{ width: "100%", padding: "9px 38px 9px 34px", borderRadius: "9px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
                      onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                      onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }} />
                    <button type="button" onClick={() => setShowPw((p) => ({ ...p, [key]: !p[key] }))}
                      style={{ position: "absolute", right: "11px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.textSecondary, display: "flex" }}>
                      {showPw[key] ? <VisibilityOffOutlined style={{ width: "15px" }} /> : <VisibilityOutlined style={{ width: "15px" }} />}
                    </button>
                  </div>
                </div>
              ))}

              <button type="button" onClick={handleChangePw}
                style={{ padding: "10px", borderRadius: "9px", border: "none", background: C.btnSecondary, color: "#fff", fontWeight: 700, fontSize: "13.5px", cursor: "pointer", transition: "opacity 0.14s" }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.85"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}>
                Update Password
              </button>
            </div>
          </div>
        </div>
      </div>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
