import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  NotificationsOutlined,
  SearchOutlined,
  PersonOutlined,
  SettingsOutlined,
  LogoutOutlined,
  CircleNotifications,
  SupportAgentOutlined,
} from "@mui/icons-material";
import { Badge, Tooltip } from "@mui/material";

const MOCK_NOTIFICATIONS = [
  { id: 1, text: "New student batch assigned",        time: "5 min ago",  read: false },
  { id: 2, text: "Placement drive scheduled – TCS",   time: "30 min ago", read: false },
  { id: 3, text: "Student query from Ravi Kumar",     time: "2 hr ago",   read: true  },
  { id: 4, text: "Staff leave request approved",      time: "4 hr ago",   read: true  },
];

const C = {
  accent:       "#1A5FA8",
  accentLight:  "#EAF2FB",
  textPrimary:  "#1A202C",
  textSecondary:"#718096",
  border:       "rgba(216,230,244,0.7)",
  white:        "#FFFFFF",
  bg:           "#F6F6F5",
  danger:       "#E53E3E",
};

function Dropdown({ trigger, children, align = "right" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div onClick={() => setOpen((v) => !v)} style={{ cursor: "pointer" }}>{trigger}</div>
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position:     "absolute",
            top:          "calc(100% + 8px)",
            [align]:      0,
            minWidth:     "220px",
            background:   C.white,
            borderRadius: "12px",
            boxShadow:    "0 8px 30px rgba(26,95,168,0.12), 0 1px 4px rgba(0,0,0,0.08)",
            border:       `1px solid ${C.border}`,
            zIndex:       9999,
            overflow:     "hidden",
            animation:    "dropIn 0.15s ease",
          }}
        >
          {children}
        </div>
      )}
      <style>{`@keyframes dropIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}

export default function AdminNavbar({
  onLogout,
  user = { name: "Admin User", email: "admin@portal.com", avatar: "AD" },
}) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <header style={{
      height:       "60px",
      background:   C.white,
      borderBottom: `1px solid ${C.border}`,
      display:      "flex",
      alignItems:   "center",
      padding:      "0 20px",
      gap:          "12px",
      flexShrink:   0,
      boxShadow:    "0 1px 0 rgba(216,230,244,0.8)",
      zIndex:       20,
      position:     "sticky",
      top:          0,
    }}>
      {/* Left spacer */}
      <div style={{ flex: 1 }} />

      {/* Center — Search */}
      <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: "100%", maxWidth: "380px" }}>
          <SearchOutlined style={{
            position:  "absolute",
            left:      "11px",
            top:       "50%",
            transform: "translateY(-50%)",
            width:     "17px",
            height:    "17px",
            color:     C.textSecondary,
            pointerEvents: "none",
          }} />
          <input
            type="text"
            placeholder="Search students, staff, batches…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width:        "100%",
              padding:      "8px 14px 8px 36px",
              borderRadius: "9px",
              border:       "1.5px solid rgba(216,230,244,0.8)",
              background:   "#F0F4F8",
              fontSize:     "13px",
              color:        C.textPrimary,
              outline:      "none",
              transition:   "border-color 0.15s, box-shadow 0.15s",
              boxSizing:    "border-box",
            }}
            onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#FFFFFF"; e.target.style.boxShadow = "0 0 0 3px rgba(168,202,236,0.2)"; }}
            onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; e.target.style.boxShadow = "none"; }}
          />
        </div>
      </div>

      {/* Right actions */}
      <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "4px" }}>

        {/* Support icon — raise ticket to super admin */}
        <Tooltip title="Raise Support Ticket" arrow>
          <div
            onClick={() => navigate("/admin/support")}
            style={{
              width:          "36px",
              height:         "36px",
              borderRadius:   "9px",
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              cursor:         "pointer",
              transition:     "background 0.14s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            <SupportAgentOutlined style={{ width: "20px", height: "20px", color: C.textSecondary }} />
          </div>
        </Tooltip>

        {/* Notifications */}
        <Dropdown
          align="right"
          trigger={
            <Tooltip title="Notifications" arrow>
              <div style={{
                width:          "36px",
                height:         "36px",
                borderRadius:   "9px",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                cursor:         "pointer",
                position:       "relative",
                transition:     "background 0.14s",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <Badge
                  badgeContent={unread}
                  color="error"
                  sx={{ "& .MuiBadge-badge": { fontSize: "10px", minWidth: "16px", height: "16px", padding: "0 4px" } }}
                >
                  <NotificationsOutlined style={{ width: "20px", height: "20px", color: C.textSecondary }} />
                </Badge>
              </div>
            </Tooltip>
          }
        >
          <div style={{ padding: "12px 16px 8px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>Notifications</span>
            {unread > 0 && (
              <span style={{ fontSize: "11px", fontWeight: 600, color: C.accent, background: "#EAF2FB", padding: "2px 7px", borderRadius: "20px" }}>
                {unread} new
              </span>
            )}
          </div>
          {MOCK_NOTIFICATIONS.map((n) => (
            <div
              key={n.id}
              style={{
                padding:    "10px 16px",
                display:    "flex",
                gap:        "10px",
                alignItems: "flex-start",
                background: n.read ? "transparent" : "#F4F8FC",
                borderBottom: `1px solid ${C.border}`,
                cursor:     "pointer",
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#EEF4F9"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = n.read ? "transparent" : "#F4F8FC"; }}
            >
              <CircleNotifications style={{ width: "16px", height: "16px", color: n.read ? C.textSecondary : C.accent, marginTop: "2px", flexShrink: 0 }} />
              <div>
                <p style={{ margin: 0, fontSize: "12.5px", fontWeight: n.read ? 400 : 600, color: C.textPrimary, lineHeight: 1.4 }}>{n.text}</p>
                <p style={{ margin: "2px 0 0", fontSize: "11px", color: C.textSecondary }}>{n.time}</p>
              </div>
            </div>
          ))}
          <div style={{ padding: "8px 16px", textAlign: "center" }}>
            <span style={{ fontSize: "12px", color: C.accent, fontWeight: 600, cursor: "pointer" }}>View all notifications</span>
          </div>
        </Dropdown>

        {/* Divider */}
        <div style={{ width: "1px", height: "24px", background: C.border, margin: "0 4px" }} />

        {/* Avatar dropdown */}
        <Dropdown
          align="right"
          trigger={
            <div style={{
              display:      "flex",
              alignItems:   "center",
              gap:          "8px",
              padding:      "4px 8px 4px 4px",
              borderRadius: "9px",
              cursor:       "pointer",
              transition:   "background 0.14s",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <div style={{
                width:          "32px",
                height:         "32px",
                borderRadius:   "50%",
                background:     C.accent,
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                flexShrink:     0,
              }}>
                <span style={{ color: "#fff", fontSize: "12px", fontWeight: 700 }}>{user.avatar}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "12.5px", fontWeight: 700, color: C.textPrimary, lineHeight: 1.2 }}>{user.name}</span>
                <span style={{ fontSize: "10.5px", color: C.textSecondary }}>Admin</span>
              </div>
            </div>
          }
        >
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC" }}>
            <p style={{ margin: 0, fontSize: "13px", fontWeight: 700, color: C.textPrimary }}>{user.name}</p>
            <p style={{ margin: "2px 0 0", fontSize: "11px", color: C.textSecondary }}>{user.email}</p>
          </div>
          {[
            { icon: PersonOutlined,  label: "Profile",  action: () => navigate("/admin/profile") },
            { icon: SettingsOutlined,label: "Settings", action: () => {}                         },
          ].map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              type="button"
              onClick={action}
              style={{
                width:       "100%",
                display:     "flex",
                alignItems:  "center",
                gap:         "10px",
                padding:     "10px 16px",
                border:      "none",
                background:  "transparent",
                cursor:      "pointer",
                fontSize:    "13px",
                fontWeight:  500,
                color:       C.textPrimary,
                textAlign:   "left",
                transition:  "background 0.12s",
                borderBottom: `1px solid ${C.border}`,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#F4F8FC"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <Icon style={{ width: "16px", height: "16px", color: C.textSecondary }} />
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={onLogout}
            style={{
              width:       "100%",
              display:     "flex",
              alignItems:  "center",
              gap:         "10px",
              padding:     "10px 16px",
              border:      "none",
              background:  "transparent",
              cursor:      "pointer",
              fontSize:    "13px",
              fontWeight:  500,
              color:       C.danger,
              textAlign:   "left",
              transition:  "background 0.12s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#FFF5F5"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            <LogoutOutlined style={{ width: "16px", height: "16px" }} />
            Logout
          </button>
        </Dropdown>
      </div>
    </header>
  );
}
