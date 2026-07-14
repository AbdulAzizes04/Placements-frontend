import { useState, useMemo } from "react";
import {
  ConfirmationNumberOutlined, SearchOutlined, VisibilityOutlined, CloseOutlined,
  AssignmentOutlined, CheckCircleOutlined, CancelOutlined, FilterListOutlined,
  SendOutlined, AttachFileOutlined, PersonOutlined, CalendarTodayOutlined,
  TrendingUpOutlined, TrendingDownOutlined,
} from "@mui/icons-material";
import { Dialog, DialogTitle, DialogContent, Snackbar, Alert, Tooltip, Chip } from "@mui/material";

/* ── Colors ──────────────────────────────────────────────────────────────── */
const C = {
  accent: "#1A5FA8", card: "#FFFFFF", textPrimary: "#1A202C",
  textSecondary: "#718096", border: "rgba(216,230,244,0.6)",
  btnPrimary: "#b8d7ec", btnSecondary: "#1A202C", danger: "#E53E3E",
};

/* ── Priority / Status metadata ──────────────────────────────────────────── */
const PRIORITY_META = {
  Low:      { bg: "#EBF8FF", color: "#2B6CB0" },
  Medium:   { bg: "#FFFBEB", color: "#B7791F" },
  High:     { bg: "#FFF5F5", color: "#C53030" },
  Critical: { bg: "#1A202C", color: "#FFFFFF" },
};
const STATUS_META = {
  Open:        { bg: "#EAF2FB", color: "#1A5FA8" },
  "In Progress":{ bg: "#FFFBEB", color: "#B7791F" },
  Resolved:    { bg: "#F0FFF4", color: "#276749" },
  Closed:      { bg: "#F7FAFC", color: "#718096" },
};

/* ── Mock data ───────────────────────────────────────────────────────────── */
let TKT_ID = 1042;
const MOCK_TICKETS = [
  { id: "TKT-1001", subject: "Login page not loading",          org: "Alpha Corp",  dept: "Engineering", raisedBy: "Raj Kumar",   assignedTo: "Admin Team", priority: "High",     status: "In Progress", createdAt: "2024-07-01", desc: "Users unable to login via SSO. Error 502 appearing on the login screen.", messages: [{ from: "Raj Kumar", text: "The issue is happening since 10 AM.", time: "07/01 10:15" }, { from: "Admin", text: "We're investigating the SSO gateway.", time: "07/01 10:45" }] },
  { id: "TKT-1002", subject: "Bulk user import failure",        org: "Beta Ltd",    dept: "HR & Admin",  raisedBy: "Anjali Singh",assignedTo: "—",          priority: "Medium",   status: "Open",        createdAt: "2024-07-02", desc: "CSV import throws a 500 error for files over 500 rows.", messages: [] },
  { id: "TKT-1003", subject: "Dashboard charts not rendering",  org: "Gamma Inc",   dept: "Operations",  raisedBy: "Meena Nair",  assignedTo: "Dev Team",   priority: "Low",      status: "Resolved",    createdAt: "2024-06-28", desc: "Recharts Pie chart throws a render error in Safari.", messages: [{ from: "Meena Nair", text: "Happening only in Safari 17.", time: "06/28 14:00" }] },
  { id: "TKT-1004", subject: "Production server down",          org: "Delta Group",  dept: "Finance",     raisedBy: "Suresh Babu", assignedTo: "Infra Team", priority: "Critical", status: "Open",        createdAt: "2024-07-03", desc: "All services unreachable. Production outage since 3 PM.", messages: [] },
  { id: "TKT-1005", subject: "Email notifications not sending", org: "Epsilon Co",  dept: "Sales",       raisedBy: "Arjun Das",   assignedTo: "—",          priority: "Medium",   status: "Closed",      createdAt: "2024-06-25", desc: "SMTP relay rejecting mails for @epsilon.com domain.", messages: [] },
];

/* ── Reusable UI ─────────────────────────────────────────────────────────── */
function Card({ children, style = {} }) {
  return <div style={{ background: C.card, borderRadius: "12px", border: `1px solid ${C.border}`, boxShadow: "0 1px 4px rgba(26,95,168,0.06)", ...style }}>{children}</div>;
}
function PriorityBadge({ priority }) {
  const m = PRIORITY_META[priority] || PRIORITY_META.Low;
  return <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 700, background: m.bg, color: m.color }}>{priority}</span>;
}
function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.Open;
  return <span style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11.5px", fontWeight: 600, background: m.bg, color: m.color }}>{status}</span>;
}
function ActionBtn({ onClick, icon: Icon, label, color = C.accent, bg = "#EAF2FB" }) {
  return (
    <Tooltip title={label} arrow>
      <button type="button" onClick={onClick}
        style={{ width: "28px", height: "28px", borderRadius: "7px", border: "none", background: bg, color, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon style={{ width: "15px", height: "15px" }} />
      </button>
    </Tooltip>
  );
}

const TH = ({ children }) => <th style={{ padding: "10px 14px", textAlign: "left", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em", background: "#F4F8FC", borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{children}</th>;
const TD = ({ children, style }) => <td style={{ padding: "11px 14px", fontSize: "13px", color: C.textPrimary, borderBottom: `1px solid ${C.border}`, verticalAlign: "middle", ...style }}>{children}</td>;

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Support() {
  const [tickets, setTickets]       = useState(MOCK_TICKETS);
  const [search, setSearch]         = useState("");
  const [priorityF, setPriorityF]   = useState("All");
  const [statusF, setStatusF]       = useState("All");
  const [detail, setDetail]         = useState(null);
  const [reply, setReply]           = useState("");
  const [snack, setSnack]           = useState({ open: false, msg: "", sev: "success" });

  const notify = (msg, sev = "success") => setSnack({ open: true, msg, sev });

  const filtered = useMemo(() => tickets.filter((t) => {
    const matchSearch = [t.id, t.subject, t.org, t.raisedBy].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchPri    = priorityF === "All" || t.priority === priorityF;
    const matchStatus = statusF   === "All" || t.status   === statusF;
    return matchSearch && matchPri && matchStatus;
  }), [tickets, search, priorityF, statusF]);

  const updateTicket = (id, patch) => {
    setTickets((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t));
    if (detail?.id === id) setDetail((d) => ({ ...d, ...patch }));
  };

  const handleAssign   = (t) => { updateTicket(t.id, { assignedTo: "Admin Team", status: "In Progress" }); notify(`Ticket ${t.id} assigned.`); };
  const handleResolve  = (t) => { updateTicket(t.id, { status: "Resolved" }); notify(`Ticket ${t.id} resolved.`, "success"); };
  const handleClose    = (t) => { updateTicket(t.id, { status: "Closed"   }); notify(`Ticket ${t.id} closed.`,  "warning"); };

  const handleSendReply = () => {
    if (!reply.trim()) return;
    const msg = { from: "Super Admin", text: reply.trim(), time: new Date().toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", month: "2-digit", day: "2-digit" }) };
    updateTicket(detail.id, { messages: [...detail.messages, msg] });
    setReply("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

      {/* Header */}
      <div>
        <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: C.textPrimary }}>Help & Support</h1>
        <p  style={{ margin: "3px 0 0", fontSize: "13px", color: C.textSecondary }}>Manage and resolve support tickets</p>
      </div>

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Open Tickets", value: tickets.filter((t) => t.status === "Open").length, icon: ConfirmationNumberOutlined, accent: "#1A5FA8", light: "#EAF2FB", growth: "+4%", up: true },
          { label: "In Progress", value: tickets.filter((t) => t.status === "In Progress").length, icon: AssignmentOutlined, accent: "#D69E2E", light: "#FFFBEB", growth: "-2%", up: false },
          { label: "Resolved Tickets", value: tickets.filter((t) => t.status === "Resolved").length, icon: CheckCircleOutlined, accent: "#38A169", light: "#F0FFF4", growth: "+12%", up: true },
          { label: "Closed Tickets", value: tickets.filter((t) => t.status === "Closed").length, icon: CancelOutlined, accent: "#718096", light: "#F7FAFC", growth: "+8%", up: true }
        ].map(({ label, value, icon: Icon, accent, light, growth, up }) => (
          <Card key={label} style={{ padding: "16px 18px", transition: "box-shadow 0.15s", cursor: "default" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: "11px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                <p style={{ margin: "6px 0 4px", fontSize: "26px", fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.5px" }}>{value}</p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  {up
                    ? <TrendingUpOutlined style={{ width: "13px", height: "13px", color: "#38A169" }} />
                    : <TrendingDownOutlined style={{ width: "13px", height: "13px", color: "#E53E3E" }} />
                  }
                  <span style={{ fontSize: "11.5px", fontWeight: 600, color: up ? "#38A169" : "#E53E3E" }}>{growth}</span>
                  <span style={{ fontSize: "11px", color: C.textSecondary }}>vs last month</span>
                </div>
              </div>
              <div style={{
                width: "40px", height: "40px", borderRadius: "10px",
                background: light, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Icon style={{ width: "20px", height: "20px", color: accent }} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <SearchOutlined style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", width: "15px", color: C.textSecondary, pointerEvents: "none" }} />
            <input type="text" placeholder="Search ticket ID, subject, org…" value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ width: "100%", padding: "8px 12px 8px 32px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", boxSizing: "border-box" }}
              onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
              onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.8)"; e.target.style.background = "#F0F4F8"; }} />
          </div>

          {/* Priority filter */}
          <select value={priorityF} onChange={(e) => setPriorityF(e.target.value)}
            style={{ padding: "8px 12px", borderRadius: "8px", border: "1.5px solid rgba(216,230,244,0.8)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none", cursor: "pointer" }}>
            <option value="All">All Priorities</option>
            {["Low","Medium","High","Critical"].map((p) => <option key={p}>{p}</option>)}
          </select>

          {/* Status filter pills */}
          <div style={{ display: "flex", gap: "5px" }}>
            {["All","Open","In Progress","Resolved","Closed"].map((s) => (
              <button key={s} type="button" onClick={() => setStatusF(s)}
                style={{ padding: "5px 12px", borderRadius: "20px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 600, background: statusF === s ? C.btnPrimary : "transparent", color: statusF === s ? C.accent : C.textSecondary, transition: "background 0.14s" }}>
                {s}
              </button>
            ))}
          </div>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: C.textSecondary }}>{filtered.length} ticket{filtered.length !== 1 ? "s" : ""}</span>
        </div>
      </Card>

      {/* Table */}
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <TH>Ticket ID</TH>
                <TH>Subject</TH>
                <TH>Organization</TH>
                <TH>Raised By</TH>
                <TH>Priority</TH>
                <TH>Status</TH>
                <TH>Created</TH>
                <TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px", color: C.textSecondary }}>
                  <ConfirmationNumberOutlined style={{ width: "32px", height: "32px", display: "block", margin: "0 auto 8px" }} />
                  No tickets found
                </td></tr>
              ) : filtered.map((t, idx) => (
                <tr key={t.id} style={{ background: idx % 2 === 0 ? "#fff" : "#FAFCFF" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#EAF2FB"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#FAFCFF"; }}>
                  <TD><code style={{ background: "#F0F4F8", padding: "2px 7px", borderRadius: "5px", fontSize: "12px" }}>{t.id}</code></TD>
                  <TD>
                    <button type="button" onClick={() => setDetail(t)}
                      style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0, fontWeight: 600, fontSize: "13px", color: C.accent, textDecoration: "underline" }}>
                      {t.subject}
                    </button>
                  </TD>
                  <TD style={{ fontSize: "12.5px" }}>{t.org}</TD>
                  <TD style={{ fontSize: "12.5px" }}>{t.raisedBy}</TD>
                  <TD><PriorityBadge priority={t.priority} /></TD>
                  <TD><StatusBadge status={t.status} /></TD>
                  <TD style={{ fontSize: "12px", color: C.textSecondary }}>{t.createdAt}</TD>
                  <TD>
                    <div style={{ display: "flex", gap: "4px" }}>
                      <ActionBtn onClick={() => setDetail(t)}      icon={VisibilityOutlined}  label="View"    />
                      <ActionBtn onClick={() => handleAssign(t)}   icon={AssignmentOutlined}  label="Assign"  bg="#FFFBEB" color="#D69E2E" />
                      <ActionBtn onClick={() => handleResolve(t)}  icon={CheckCircleOutlined} label="Resolve" bg="#F0FFF4" color="#38A169" />
                      <ActionBtn onClick={() => handleClose(t)}    icon={CancelOutlined}      label="Close"   bg="#FFF5F5" color={C.danger} />
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!detail} onClose={() => setDetail(null)} maxWidth="md" fullWidth PaperProps={{ style: { borderRadius: "14px" } }}>
        {detail && <>
          <DialogTitle style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}`, background: "#F4F8FC", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <span style={{ fontSize: "16px", fontWeight: 800, color: C.textPrimary }}>{detail.subject}</span>
              <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                <code style={{ fontSize: "11px", background: "#EAF2FB", padding: "2px 7px", borderRadius: "5px", color: C.accent }}>{detail.id}</code>
                <PriorityBadge priority={detail.priority} />
                <StatusBadge   status={detail.status}   />
              </div>
            </div>
            <button type="button" onClick={() => setDetail(null)} style={{ background: "none", border: "none", cursor: "pointer", color: C.textSecondary }}><CloseOutlined /></button>
          </DialogTitle>

          <DialogContent style={{ padding: "20px 24px" }}>
            {/* Ticket info grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "18px" }}>
              {[
                [CalendarTodayOutlined, "Created",     detail.createdAt ],
                [PersonOutlined,        "Raised By",   detail.raisedBy  ],
                [PersonOutlined,        "Assigned To", detail.assignedTo],
                [AssignmentOutlined,    "Organization",detail.org       ],
                [AssignmentOutlined,    "Department",  detail.dept      ],
              ].map(([Icon, k, v]) => (
                <div key={k} style={{ display: "flex", gap: "8px", alignItems: "flex-start", padding: "10px 12px", borderRadius: "9px", background: "#F4F8FC", border: `1px solid ${C.border}` }}>
                  <Icon style={{ width: "14px", height: "14px", color: C.textSecondary, marginTop: "2px" }} />
                  <div>
                    <p style={{ margin: 0, fontSize: "10.5px", fontWeight: 600, color: C.textSecondary, textTransform: "uppercase" }}>{k}</p>
                    <p style={{ margin: "2px 0 0", fontSize: "13px", fontWeight: 600, color: C.textPrimary }}>{v}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div style={{ marginBottom: "18px", padding: "12px 16px", borderRadius: "9px", background: "#F0F4F8", border: `1px solid ${C.border}` }}>
              <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase" }}>Description</p>
              <p style={{ margin: 0, fontSize: "13.5px", color: C.textPrimary, lineHeight: 1.6 }}>{detail.desc}</p>
            </div>

            {/* Conversation */}
            <div>
              <p style={{ margin: "0 0 10px", fontSize: "12px", fontWeight: 700, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Conversation ({detail.messages.length})
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "180px", overflowY: "auto", marginBottom: "12px", paddingRight: "4px" }}>
                {detail.messages.length === 0 ? (
                  <p style={{ fontSize: "13px", color: C.textSecondary, textAlign: "center", padding: "16px 0" }}>No messages yet.</p>
                ) : detail.messages.map((m, i) => {
                  const isAdmin = m.from === "Super Admin";
                  return (
                    <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: isAdmin ? "flex-end" : "flex-start" }}>
                      <div style={{ maxWidth: "80%", padding: "9px 13px", borderRadius: isAdmin ? "12px 12px 4px 12px" : "12px 12px 12px 4px", background: isAdmin ? "#EAF2FB" : "#F4F8FC", border: `1px solid ${C.border}` }}>
                        <p style={{ margin: 0, fontSize: "12px", fontWeight: 700, color: C.accent }}>{m.from}</p>
                        <p style={{ margin: "2px 0 0", fontSize: "13px", color: C.textPrimary }}>{m.text}</p>
                      </div>
                      <span style={{ fontSize: "10.5px", color: C.textSecondary, marginTop: "2px" }}>{m.time}</span>
                    </div>
                  );
                })}
              </div>

              {/* Reply box */}
              <div style={{ display: "flex", gap: "8px" }}>
                <input type="text" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Type a reply…" onKeyDown={(e) => e.key === "Enter" && handleSendReply()}
                  style={{ flex: 1, padding: "9px 13px", borderRadius: "9px", border: "1.5px solid rgba(216,230,244,0.9)", background: "#F0F4F8", fontSize: "13px", color: C.textPrimary, outline: "none" }}
                  onFocus={(e) => { e.target.style.borderColor = "#A8CAEC"; e.target.style.background = "#fff"; }}
                  onBlur={(e)  => { e.target.style.borderColor = "rgba(216,230,244,0.9)"; e.target.style.background = "#F0F4F8"; }} />
                <button type="button" onClick={handleSendReply}
                  style={{ padding: "9px 16px", borderRadius: "9px", border: "none", background: C.btnPrimary, color: C.accent, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "5px" }}>
                  <SendOutlined style={{ width: "15px" }} /> Send
                </button>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: "flex", gap: "8px", marginTop: "16px", paddingTop: "14px", borderTop: `1px solid ${C.border}` }}>
              <button type="button" onClick={() => { handleAssign(detail); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#FFFBEB", color: "#B7791F", fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                <AssignmentOutlined style={{ width: "15px" }} /> Assign
              </button>
              <button type="button" onClick={() => { handleResolve(detail); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#F0FFF4", color: "#38A169", fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                <CheckCircleOutlined style={{ width: "15px" }} /> Resolve
              </button>
              <button type="button" onClick={() => { handleClose(detail); setDetail(null); }} style={{ flex: 1, padding: "9px", borderRadius: "9px", border: "none", background: "#FFF5F5", color: C.danger, fontWeight: 700, fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                <CancelOutlined style={{ width: "15px" }} /> Close Ticket
              </button>
            </div>
          </DialogContent>
        </>}
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack((s) => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.sev} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontSize: "13px" }}>{snack.msg}</Alert>
      </Snackbar>
    </div>
  );
}
